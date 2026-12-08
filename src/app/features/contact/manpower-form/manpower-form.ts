import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EQUIPMENT_OPTIONS, HEAD_OFFICE, INDUSTRY_OPTIONS } from '../../../core/data/company.data';
import { WebsiteFormsService } from '../../../core/services/website-forms.service';
import { ScriptSubmission } from '../../../shared/forms/script-submission';
import { ErrorSummary, FieldProblem } from '../../../shared/forms/error-summary';
import { Icon } from '../../../shared/components/icon/icon';

const LABELS: Record<string, string> = {
  name: 'Name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone / WhatsApp',
  industry: 'Industry',
  equipment: 'Equipment type',
  requiredRole: 'Required role and skills',
  headcount: 'Number of people',
  siteLocation: 'Site location',
  startDate: 'Required start date',
};

/** Today in the visitor's time zone, as yyyy-mm-dd (min value of the start date). */
function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Client manpower enquiry — emailed automatically by the Apps Script endpoint (MANPOWER_ENQUIRY). */
@Component({
  selector: 'app-manpower-form',
  imports: [ReactiveFormsModule, Icon, ErrorSummary],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './manpower-form.html',
})
export class ManpowerForm {
  /** Service key (turbine, compressor, pump, seal) used to pre-select the equipment type. */
  readonly service = input<string>();

  private readonly api = inject(WebsiteFormsService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly industries = INDUSTRY_OPTIONS;
  protected readonly equipment = EQUIPMENT_OPTIONS;
  protected readonly office = HEAD_OFFICE;
  protected readonly minDate = today();

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    company: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    industry: ['', Validators.required],
    equipment: ['', Validators.required],
    requiredRole: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(1000)]],
    headcount: ['', [Validators.required, Validators.pattern(/^\d{1,4}$/), Validators.min(1)]],
    siteLocation: ['', [Validators.required, Validators.maxLength(150)]],
    startDate: ['', Validators.required],
    /** Honeypot — hidden from people, filled in by bots. */
    website: [''],
  });

  /** Shared submit flow: confirmed success only, same reference for retries, verification. */
  protected readonly submission = new ScriptSubmission();
  protected readonly company = signal('');
  protected readonly problems = signal<FieldProblem[]>([]);
  protected readonly attempt = signal(0);

  constructor() {
    effect(() => {
      const key = this.service();
      if (key && this.equipment.some((e) => e.key === key)) this.form.controls.equipment.setValue(key);
    });
  }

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
          .map(([name]) => ({ id: `mp-${name}`, label: LABELS[name] })),
      );
      this.attempt.update((n) => n + 1);
      return;
    }
    this.problems.set([]);

    const v = this.form.getRawValue();
    this.form.disable({ emitEvent: false });
    this.submission.run(
      this.api.submitManpower(this.submission.meta(v.website), {
        name: v.name,
        company: v.company,
        email: v.email,
        phone: v.phone,
        industry: v.industry,
        equipment: this.equipment.find((e) => e.key === v.equipment)?.label ?? v.equipment,
        requiredRole: v.requiredRole,
        headcount: String(v.headcount), // number inputs yield numbers
        siteLocation: v.siteLocation,
        startDate: new Date(`${v.startDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      }),
      {
        fields: Object.keys(LABELS),
        onSent: () => this.company.set(v.company.trim()),
        onFields: (fields) => {
          this.form.enable({ emitEvent: false });
          for (const f of fields) this.form.get(f)?.setErrors({ server: true });
          this.problems.set(fields.filter((f) => f in LABELS).map((f) => ({ id: `mp-${f}`, label: LABELS[f] })));
          this.attempt.update((n) => n + 1);
        },
        onSettled: () => this.form.enable({ emitEvent: false }),
      },
    );
  }

  protected startAnother(): void {
    this.form.reset();
    this.submission.startOver();
  }
}
