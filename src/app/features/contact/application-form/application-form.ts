import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  APPLICATION_AVAILABILITY,
  APPLICATION_ENDPOINT,
  APPLICATION_INDUSTRIES,
  APPLICATION_SPECIALIZATIONS,
  HEAD_OFFICE,
} from '../../../core/data/company.data';
import { Icon } from '../../../shared/components/icon/icon';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_EXTENSIONS = ['pdf', 'doc', 'docx'];
const CV_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '', // some browsers/OSes report no type for .doc/.docx
];

type Status = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Candidate application with CV upload. Posts multipart data to the serverless
 * endpoint, which validates it again and emails it (with the CV attached) to the company.
 * Success is only shown once the endpoint confirms the email service accepted it.
 */
@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './application-form.html',
  styleUrl: './application-form.scss',
})
export class ApplicationForm {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly specializations = APPLICATION_SPECIALIZATIONS;
  protected readonly industries = APPLICATION_INDUSTRIES;
  protected readonly availability = APPLICATION_AVAILABILITY;
  protected readonly office = HEAD_OFFICE;

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    location: ['', [Validators.required, Validators.maxLength(120)]],
    experience: ['', [Validators.required, Validators.min(0), Validators.max(60), Validators.pattern(/^\d{1,2}(\.\d)?$/)]],
    specialization: ['', Validators.required],
    currentPosition: ['', Validators.maxLength(120)],
    preferredIndustry: [''],
    availability: ['', Validators.required],
    message: ['', Validators.maxLength(2000)],
    consent: [false, Validators.requiredTrue],
    /** Honeypot — hidden from people, filled in by bots. */
    website: [''],
  });

  protected readonly file = signal<File | null>(null);
  protected readonly fileError = signal('');
  protected readonly fileTouched = signal(false);
  protected readonly dragging = signal(false);

  protected readonly status = signal<Status>('idle');
  protected readonly progress = signal(0);
  protected readonly errorMessage = signal('');
  protected readonly submittedName = signal('');

  private startedAt = Date.now();
  private submissionId = this.newId();
  private request?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected cvInvalid(): boolean {
    return this.fileTouched() && (!!this.fileError() || !this.file());
  }

  protected formatSize(bytes: number): string {
    return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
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
      this.fileError.set('Please upload your CV as a PDF, DOC or DOCX file.');
    } else if (candidate.size === 0) {
      this.file.set(null);
      this.fileError.set('This file is empty. Please choose another file.');
    } else if (candidate.size > MAX_CV_BYTES) {
      this.file.set(null);
      this.fileError.set(`This file is ${this.formatSize(candidate.size)}. The maximum size is 5 MB.`);
    } else {
      this.file.set(candidate);
      this.fileError.set('');
    }
  }

  // ------------------------------------------------------------------ Submit
  protected submit(): void {
    if (this.status() === 'submitting') return; // no duplicate submissions

    this.fileTouched.set(true);
    const cv = this.file();
    if (this.form.invalid || !cv) {
      this.form.markAllAsTouched();
      this.errorMessage.set('');
      this.focusFirstError();
      return;
    }

    const value = this.form.getRawValue();
    const body = new FormData();
    for (const [key, val] of Object.entries(value)) body.append(key, String(val));
    body.append('startedAt', String(this.startedAt));
    body.append('submissionId', this.submissionId);
    body.append('cv', cv, cv.name);

    this.status.set('submitting');
    this.progress.set(0);
    this.errorMessage.set('');
    this.form.disable({ emitEvent: false });

    this.request = this.http
      .post<{ ok?: boolean; error?: string }>(APPLICATION_ENDPOINT, body, { observe: 'events', reportProgress: true })
      .subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            this.progress.set(Math.round((event.loaded / event.total) * 100));
          } else if (event.type === HttpEventType.Response) {
            if (event.body?.ok) {
              this.submittedName.set(value.fullName.trim());
              this.status.set('success');
              this.reset();
            } else {
              this.fail(event.body?.error);
            }
          }
        },
        error: (error: HttpErrorResponse) => this.fail(typeof error.error?.error === 'string' ? error.error.error : undefined, error.status),
      });
  }

  protected startAnother(): void {
    this.status.set('idle');
  }

  private fail(message?: string, httpStatus?: number): void {
    this.form.enable({ emitEvent: false });
    this.status.set('error');
    this.errorMessage.set(
      message ??
        (httpStatus === 0
          ? 'We couldn’t reach our server. Please check your connection and try again.'
          : 'Something went wrong while sending your application. Please try again.'),
    );
  }

  private reset(): void {
    this.form.reset();
    this.form.enable({ emitEvent: false });
    this.file.set(null);
    this.fileError.set('');
    this.fileTouched.set(false);
    this.progress.set(0);
    this.startedAt = Date.now();
    this.submissionId = this.newId();
  }

  private newId(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private focusFirstError(): void {
    queueMicrotask(() => document.querySelector<HTMLElement>('.application .is-invalid, .application .upload.is-invalid button')?.focus());
  }
}
