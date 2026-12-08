import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ENGINEER_SPECIALISATIONS, HEAD_OFFICE, PREFERRED_ROLE_OPTIONS } from '../../../core/data/company.data';
import { WebsiteFormsService } from '../../../core/services/website-forms.service';
import { ScriptSubmission } from '../../../shared/forms/script-submission';
import { ErrorSummary, FieldProblem } from '../../../shared/forms/error-summary';
import { Icon } from '../../../shared/components/icon/icon';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_EXTENSIONS = ['pdf', 'doc', 'docx'];
const CV_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '', // some browsers/OSes report no type for .doc/.docx
];

const atLeastOne = (control: AbstractControl<string[]>): ValidationErrors | null => (control.value.length ? null : { required: true });

/** Labels used by the error summary, in form order (keys also match the server's field names). */
const LABELS: Record<string, string> = {
  fullName: 'Full name',
  email: 'Email address',
  phone: 'Phone number',
  location: 'Current location',
  qualification: 'Qualification',
  experience: 'Years of experience',
  preferredRole: 'Preferred role',
  equipment: 'Equipment experience',
  message: 'Additional message',
  consent: 'Consent',
};
const SERVER_FIELD: Record<string, string> = { equipmentExperience: 'equipment' };

/**
 * Careers application: sends the details and the original CV to the Apps Script endpoint,
 * which emails them with the CV attached. Success is shown only after the server confirms.
 */
@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule, Icon, ErrorSummary],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './application-form.html',
})
export class ApplicationForm {
  private readonly api = inject(WebsiteFormsService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly roles = PREFERRED_ROLE_OPTIONS;
  protected readonly equipmentOptions = ENGINEER_SPECIALISATIONS;
  protected readonly office = HEAD_OFFICE;
  protected readonly maxLabel = '5 MB';

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    location: ['', [Validators.required, Validators.maxLength(120)]],
    qualification: ['', [Validators.required, Validators.maxLength(150)]],
    experience: ['', [Validators.required, Validators.pattern(/^\d{1,2}(\.\d)?$/), Validators.max(60)]],
    preferredRole: ['', Validators.required],
    equipment: this.fb.control<string[]>([], atLeastOne),
    message: ['', Validators.maxLength(2000)],
    consent: [false, Validators.requiredTrue],
    /** Honeypot — hidden from people, filled in by bots. */
    website: [''],
  });

  /** Shared submit flow: confirmed success only, same reference for retries, verification. */
  protected readonly submission = new ScriptSubmission();
  protected readonly submittedName = signal('');
  protected readonly problems = signal<FieldProblem[]>([]);
  protected readonly attempt = signal(0);

  protected readonly file = signal<File | null>(null);
  protected readonly fileError = signal('');
  protected readonly fileTouched = signal(false);
  protected readonly dragging = signal(false);

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected cvInvalid(): boolean {
    return this.fileTouched() && (!!this.fileError() || !this.file());
  }

  protected formatSize(bytes: number): string {
    return bytes >= 1024 * 1024 ? `${+(bytes / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  // ------------------------------------------------------------------ Equipment experience
  protected hasEquipment(item: string): boolean {
    return this.form.controls.equipment.value.includes(item);
  }

  protected toggleEquipment(item: string, checked: boolean): void {
    const control = this.form.controls.equipment;
    const next = checked ? [...control.value, item] : control.value.filter((v) => v !== item);
    control.setValue(this.equipmentOptions.filter((o) => next.includes(o)));
    control.markAsTouched();
  }

  // ------------------------------------------------------------------ CV file
  protected onFileInput(input: HTMLInputElement): void {
    const picked = input.files?.[0];
    if (picked) this.setFile(picked);
    input.value = ''; // allow choosing the same file again after removing it
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.submission.busy()) return;
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) this.setFile(dropped);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected removeFile(): void {
    this.file.set(null);
    this.fileError.set('');
    this.fileTouched.set(true);
  }

  private setFile(candidate: File): void {
    this.fileTouched.set(true);
    const extension = (candidate.name.split('.').pop() ?? '').toLowerCase();
    if (!CV_EXTENSIONS.includes(extension) || !CV_MIME.includes(candidate.type)) {
      this.file.set(null);
      this.fileError.set('Please choose your CV as a PDF, DOC or DOCX file.');
    } else if (candidate.size === 0) {
      this.file.set(null);
      this.fileError.set('This file is empty. Please choose another file.');
    } else if (candidate.size > MAX_CV_BYTES) {
      this.file.set(null);
      this.fileError.set(`This file is ${this.formatSize(candidate.size)}. The maximum size is ${this.maxLabel}.`);
    } else {
      this.file.set(candidate);
      this.fileError.set('');
    }
  }

  // ------------------------------------------------------------------ Submit
  protected submit(): void {
    if (this.submission.busy() || this.submission.phase() === 'uncertain') return;

    this.fileTouched.set(true);
    const cv = this.file();
    if (this.form.invalid || !cv) {
      this.form.markAllAsTouched();
      const problems = Object.entries(this.form.controls)
        .filter(([name, c]) => name in LABELS && c.invalid)
        .map(([name]) => ({ id: name === 'equipment' ? 'cv-equipment-0' : `cv-${name}`, label: LABELS[name] }));
      if (!cv) problems.push({ id: 'cv-file-button', label: 'Resume / CV' });
      this.problems.set(problems);
      this.attempt.update((n) => n + 1);
      return;
    }
    this.problems.set([]);

    const v = this.form.getRawValue();
    this.form.disable({ emitEvent: false });
    this.submission.run(
      this.api.submitCareers({
        ...this.submission.meta(v.website),
        consent: v.consent,
        applicant: {
          fullName: v.fullName,
          email: v.email,
          phone: v.phone,
          location: v.location,
          qualification: v.qualification,
          experience: String(v.experience), // number inputs yield numbers
          preferredRole: v.preferredRole,
          equipmentExperience: v.equipment.join(', '),
          message: v.message,
        },
        cv,
      }),
      {
        fields: [...Object.keys(LABELS), ...Object.keys(SERVER_FIELD)],
        onSent: () => this.submittedName.set(v.fullName.trim()),
        onFields: (fields) => this.showServerFieldErrors(fields),
        onSettled: () => this.form.enable({ emitEvent: false }),
      },
    );
  }

  protected startAnother(): void {
    this.form.reset();
    this.file.set(null);
    this.fileError.set('');
    this.fileTouched.set(false);
    this.submission.startOver();
  }

  private showServerFieldErrors(fields: string[]): void {
    const names = fields.map((f) => SERVER_FIELD[f] ?? f).filter((f) => f in LABELS);
    this.form.enable({ emitEvent: false });
    for (const name of names) this.form.get(name)?.setErrors({ server: true });
    this.problems.set(names.map((name) => ({ id: name === 'equipment' ? 'cv-equipment-0' : `cv-${name}`, label: LABELS[name] })));
    this.attempt.update((n) => n + 1);
  }
}
