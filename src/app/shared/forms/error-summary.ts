import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input } from '@angular/core';

export interface FieldProblem {
  /** id of the input to focus */
  id: string;
  label: string;
}

/** Accessible list of the fields that need attention, shown after a failed submit attempt. */
@Component({
  selector: 'app-error-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'form__full' },
  template: `
    @if (problems().length) {
      <div class="alert error-summary" role="alert" tabindex="-1">
        <strong>Please check {{ problems().length === 1 ? 'this field' : 'these ' + problems().length + ' fields' }}:</strong>
        <ul>
          @for (p of problems(); track p.id) {
            <li><a [href]="'#' + p.id" (click)="focus($event, p.id)">{{ p.label }}</a></li>
          }
        </ul>
      </div>
    }
  `,
})
export class ErrorSummary {
  readonly problems = input<FieldProblem[]>([]);
  /** Bumped by the form on each failed submit, to move focus to the summary. */
  readonly attempt = input(0);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  constructor() {
    effect(() => {
      if (this.attempt() > 0 && this.problems().length) {
        queueMicrotask(() => this.host.nativeElement.querySelector<HTMLElement>('.error-summary')?.focus());
      }
    });
  }

  protected focus(event: Event, id: string): void {
    event.preventDefault();
    const el = document.getElementById(id);
    el?.scrollIntoView({ block: 'center' });
    el?.focus();
  }
}
