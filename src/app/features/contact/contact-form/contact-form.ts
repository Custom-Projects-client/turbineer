import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HEAD_OFFICE } from '../../../core/data/company.data';
import { WebsiteFormsService } from '../../../core/services/website-forms.service';
import { ScriptSubmission } from '../../../shared/forms/script-submission';
import { ErrorSummary, FieldProblem } from '../../../shared/forms/error-summary';
import { Icon } from '../../../shared/components/icon/icon';

const LABELS: Record<string, string> = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  subject: 'Subject',
  message: 'Message',
};

/** General contact enquiry — emailed automatically by the Apps Script endpoint (GENERAL_ENQUIRY). */
@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, Icon, ErrorSummary],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact-form.html',
})
export class ContactForm {
  private readonly api = inject(WebsiteFormsService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly office = HEAD_OFFICE;

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    subject: ['', [Validators.required, Validators.maxLength(150)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    /** Honeypot — hidden from people, filled in by bots. */
    website: [''],
  });

  /** Shared submit flow: confirmed success only, same reference for retries, verification. */
  protected readonly submission = new ScriptSubmission();
  protected readonly problems = signal<FieldProblem[]>([]);
  protected readonly attempt = signal(0);

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.submission.busy() || this.submission.phase() === 'uncertain') return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.problems.set(
        Object.entries(this.form.controls)
          .filter(([name, c]) => name in LABELS && c.invalid)
          .map(([name]) => ({ id: `ct-${name}`, label: LABELS[name] })),
      );
      this.attempt.update((n) => n + 1);
      return;
    }
    this.problems.set([]);

    const { website, ...enquiry } = this.form.getRawValue();
    this.form.disable({ emitEvent: false });
    this.submission.run(this.api.submitGeneral(this.submission.meta(website), enquiry), {
      fields: Object.keys(LABELS),
      onFields: (fields) => {
        this.form.enable({ emitEvent: false });
        for (const f of fields) this.form.get(f)?.setErrors({ server: true });
        this.problems.set(fields.filter((f) => f in LABELS).map((f) => ({ id: `ct-${f}`, label: LABELS[f] })));
        this.attempt.update((n) => n + 1);
      },
      onSettled: () => this.form.enable({ emitEvent: false }),
    });
  }

  protected startAnother(): void {
    this.form.reset();
    this.submission.startOver();
  }
}
