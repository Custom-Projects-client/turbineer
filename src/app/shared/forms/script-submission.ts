import { DestroyRef, ElementRef, Injector, afterNextRender, computed, inject, signal } from '@angular/core';
import { Observable, Subscription, timer } from 'rxjs';
import { SubmissionError, SubmissionMeta, SubmissionProgress, WebsiteFormsService } from '../../core/services/website-forms.service';

/**
 * ready → preparing (Careers: reading the CV) → sending → sent
 *                                                   ↘ failed (retry available)
 *                                                   ↘ verifying → sent | failed | uncertain
 */
export type SubmissionPhase = 'ready' | 'preparing' | 'sending' | 'verifying' | 'sent' | 'failed' | 'uncertain';

/** Status checks after an unconfirmed submission: up to 6 checks, 4 s apart. */
const VERIFY_ATTEMPTS = 6;
const VERIFY_INTERVAL_MS = 4000;

export interface SubmissionHandlers {
  /** Field names this form can highlight — server field errors outside this list mean a script mismatch. */
  fields?: string[];
  /** The server confirmed the email was sent (or had already been sent: duplicate). */
  onSent?: (duplicate: boolean) => void;
  /** The server rejected specific fields. */
  onFields?: (fields: string[]) => void;
  /** The attempt ended (sent, failed or uncertain) — e.g. re-enable the form. */
  onSettled?: () => void;
}

/**
 * Shared submit flow for the website forms (Careers, Manpower, General enquiry):
 *  - success ONLY after the server confirms the email was sent;
 *  - one reference per submission, reused for retries (the server never emails it twice);
 *  - no automatic re-send when the outcome is unknown — the reference is checked instead;
 *  - the result panel is brought into view and focused (mobile, screen readers).
 * Create it in a component's injection context.
 */
export class ScriptSubmission {
  readonly phase = signal<SubmissionPhase>('ready');
  readonly errorMessage = signal('');
  readonly canRetry = signal(false);
  readonly reference = signal('');
  readonly duplicate = signal(false);
  readonly busy = computed(() => ['preparing', 'sending', 'verifying'].includes(this.phase()));

  private readonly api = inject(WebsiteFormsService);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);
  private ref = this.api.newReference();
  private startedAt = Date.now();
  private request?: Subscription;
  private handlers: SubmissionHandlers = {};

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  /** Reference, start time and honeypot value to send with the form. */
  meta(website: string): SubmissionMeta {
    return { ref: this.ref, startedAt: this.startedAt, website };
  }

  /** Runs a submission. Ignored while one is in progress or its outcome is uncertain. */
  run(request: Observable<SubmissionProgress>, handlers: SubmissionHandlers = {}): void {
    if (this.busy() || this.phase() === 'uncertain') return;
    this.handlers = handlers;
    this.errorMessage.set('');
    this.canRetry.set(false);

    this.request = request.subscribe({
      next: (p) => (p.phase === 'sent' ? this.succeed(p.duplicate) : this.phase.set(p.phase)),
      error: (e: unknown) => {
        if (e instanceof SubmissionError && e.uncertain) return this.verify();
        if (e instanceof SubmissionError) {
          const known = this.handlers.fields;
          if (e.code === 'invalid_fields' && known && !e.fields.some((f) => known.includes(f))) {
            // The server rejected fields this form doesn't have: the deployed script doesn't match this website.
            return this.fail('The online form service needs updating, so this form could not be sent. Please contact us by email or phone.', false);
          }
          if (e.fields.length) this.handlers.onFields?.(e.fields);
          return this.fail(e.message, e.retryable || e.code === 'invalid_fields' || e.code === 'too_fast');
        }
        this.fail('Something went wrong. Please try again.', true);
      },
    });
  }

  /** Outcome unknown: ask the server about this reference instead of re-sending. */
  verify(): void {
    this.phase.set('verifying');
    this.request?.unsubscribe();
    let checks = 0;
    this.request = timer(0, VERIFY_INTERVAL_MS).subscribe((tick) => {
      checks = tick + 1;
      this.api.checkStatus(this.ref).subscribe({
        next: (status) => {
          if (this.phase() !== 'verifying') return;
          if (status === 'sent') return this.succeed(false);
          if (status === 'failed') return this.fail('Your submission could not be emailed. Please try again.', true);
          if (status === 'not_found') return this.fail('Your submission did not reach us. Please check your connection and try again.', true);
          if (checks >= VERIFY_ATTEMPTS) this.uncertain(); // still processing
        },
        error: () => {
          if (this.phase() === 'verifying' && checks >= VERIFY_ATTEMPTS) this.uncertain();
        },
      });
      if (checks >= VERIFY_ATTEMPTS) this.request?.unsubscribe();
    });
  }

  /** After a confirmed submission: a fresh reference for the next one. */
  startOver(): void {
    this.ref = this.api.newReference();
    this.startedAt = Date.now();
    this.phase.set('ready');
  }

  private succeed(duplicate: boolean): void {
    this.request?.unsubscribe();
    this.reference.set(this.ref);
    this.duplicate.set(duplicate);
    this.phase.set('sent');
    this.handlers.onSent?.(duplicate);
    this.handlers.onSettled?.();
    this.reveal('.success');
  }

  private fail(message: string, retryable: boolean): void {
    this.request?.unsubscribe();
    this.errorMessage.set(message);
    this.canRetry.set(retryable);
    this.phase.set('failed');
    this.handlers.onSettled?.();
    this.reveal('.alert:not(.error-summary)');
  }

  private uncertain(): void {
    this.request?.unsubscribe();
    this.reference.set(this.ref);
    this.phase.set('uncertain');
    this.reveal('.success');
  }

  /** The result replaces or follows the form: bring it into view and focus it. */
  private reveal(selector: string): void {
    afterNextRender(
      () => {
        const el = this.host.nativeElement.querySelector<HTMLElement>(selector);
        if (!el) return;
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.scrollIntoView({ block: 'center' });
        el.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
