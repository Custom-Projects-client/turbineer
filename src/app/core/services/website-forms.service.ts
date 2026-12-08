import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, concat, from, map, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Which website form is being submitted (matches FORMS in apps-script/Code.gs). */
export type WebsiteForm = 'CAREERS' | 'MANPOWER_ENQUIRY' | 'GENERAL_ENQUIRY';

export interface CareersApplicant {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  qualification: string;
  /** Years, e.g. "12" or "7.5". */
  experience: string;
  preferredRole: string;
  equipmentExperience: string;
  message: string;
}

export interface ManpowerEnquiry {
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  equipment: string;
  requiredRole: string;
  headcount: string;
  siteLocation: string;
  startDate: string;
}

export interface GeneralEnquiry {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/** Fields every submission carries. */
export interface SubmissionMeta {
  /** Unique reference — reused for retries, so the server never emails the same submission twice. */
  ref: string;
  /** When the form was first shown (ms) — the server rejects implausibly fast submissions. */
  startedAt: number;
  /** Honeypot value (empty for people). */
  website: string;
}

/** Progress of a submission, in order. */
export type SubmissionProgress =
  | { phase: 'preparing' }
  /** Details (and CV) in transit and being emailed by the server — no byte-level progress, see send(). */
  | { phase: 'sending' }
  | { phase: 'sent'; ref: string; duplicate: boolean };

/** Server-side status of a submission reference. */
export type SubmissionStatus = 'sent' | 'processing' | 'failed' | 'not_found';

export class SubmissionError extends Error {
  constructor(
    message: string,
    readonly code: string,
    /** Safe to submit again (with the same reference). */
    readonly retryable: boolean,
    /**
     * The browser could not read the server's answer, so the outcome is unknown — the email
     * may or may not have been sent. Verify with checkStatus() before doing anything else.
     */
    readonly uncertain = false,
    readonly fields: string[] = [],
  ) {
    super(message);
  }
}

interface ServerResponse {
  ok: boolean;
  ref?: string;
  status?: string;
  duplicate?: boolean;
  code?: string;
  message?: string;
  retryable?: boolean;
  fields?: string[];
}

/**
 * Sends the three website forms to the Google Apps Script Web App (apps-script/Code.gs), which
 * validates them and emails them (Careers with the original CV attached).
 *
 * Transport: a CORS "simple request" (POST, Content-Type text/plain, no upload-progress listener),
 * so the browser sends no preflight — Apps Script cannot answer one. The browser follows Apps
 * Script's redirect to script.googleusercontent.com and reads the JSON answer. Success is reported
 * ONLY when that answer says the email was sent. When the answer cannot be read, the outcome is
 * reported as uncertain and must be verified with checkStatus() (JSONP) — never by re-sending.
 */
@Injectable({ providedIn: 'root' })
export class WebsiteFormsService {
  private readonly http = inject(HttpClient);
  private readonly config = environment.email.forms;

  get configured(): boolean {
    return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(this.config.endpoint) || this.isLocalTestEndpoint();
  }

  /** A new unique submission reference. */
  newReference(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }

  /** Careers application with the CV file (sent base64-encoded, attached by the server). */
  submitCareers(meta: SubmissionMeta & { consent: boolean; applicant: CareersApplicant; cv: File }): Observable<SubmissionProgress> {
    const { cv, ...rest } = meta;
    return concat(
      of<SubmissionProgress>({ phase: 'preparing' }),
      from(toBase64(cv)).pipe(
        catchError(() => throwError(() => new SubmissionError('Your CV could not be read. Please choose the file again.', 'cv_unreadable', true))),
        switchMap((data) => this.send('CAREERS', { ...rest, cv: { name: cv.name, type: cv.type, size: cv.size, data } })),
      ),
    );
  }

  submitManpower(meta: SubmissionMeta, enquiry: ManpowerEnquiry): Observable<SubmissionProgress> {
    return this.send('MANPOWER_ENQUIRY', { ...meta, enquiry });
  }

  submitGeneral(meta: SubmissionMeta, enquiry: GeneralEnquiry): Observable<SubmissionProgress> {
    return this.send('GENERAL_ENQUIRY', { ...meta, enquiry });
  }

  /** Asks the server whether a submission reference was emailed (JSONP: readable from any origin). */
  checkStatus(ref: string): Observable<SubmissionStatus> {
    const url = `${this.config.endpoint}?action=status&ref=${encodeURIComponent(ref)}`;
    return this.http.jsonp<{ ok: boolean; status?: SubmissionStatus }>(url, 'callback').pipe(
      map((res) => {
        if (!res?.ok || !res.status) throw new Error('Invalid status response');
        return res.status;
      }),
    );
  }

  private send(form: WebsiteForm, payload: SubmissionMeta & Record<string, unknown>): Observable<SubmissionProgress> {
    if (!this.configured) {
      return throwError(() => new SubmissionError('Online submissions are not set up yet. Please contact us by email or phone.', 'not_configured', false));
    }
    const body = JSON.stringify({ ...payload, form, target: this.config.target });

    // No reportProgress: an upload-progress listener would turn this into a preflighted request,
    // which Apps Script rejects. Byte-level upload progress is therefore not available.
    const request = this.http
      .post(this.config.endpoint, body, {
        // text/plain keeps this a CORS "simple request".
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        responseType: 'text',
      })
      .pipe(
        map((text) => this.interpret(text ?? '', payload.ref)),
        catchError((error: unknown) => {
          if (error instanceof SubmissionError) return throwError(() => error);
          const status = (error as HttpErrorResponse).status;
          // Status 0: network failure OR a response the browser may not read. The request may
          // still have reached the server, so the outcome is uncertain — verify, don't resend.
          return throwError(
            () =>
              new SubmissionError(
                status === 0 ? 'We could not confirm whether your submission arrived.' : 'The service returned an unexpected error.',
                status === 0 ? 'unconfirmed' : 'http_error',
                false,
                true,
              ),
          );
        }),
      );
    return concat(of<SubmissionProgress>({ phase: 'sending' }), request);
  }

  private interpret(text: string, ref: string): SubmissionProgress {
    let res: ServerResponse;
    try {
      res = JSON.parse(text);
    } catch {
      // Not our JSON (e.g. a Google error/login page): outcome unknown — verify before retrying.
      throw new SubmissionError('We could not confirm whether your submission arrived.', 'unreadable_response', false, true);
    }
    if (res.ok && res.status === 'sent') return { phase: 'sent', ref: res.ref ?? ref, duplicate: !!res.duplicate };
    throw new SubmissionError(res.message || 'We could not process your submission.', res.code || 'server_error', res.retryable ?? false, false, res.fields ?? []);
  }

  private isLocalTestEndpoint(): boolean {
    return !environment.production && /^http:\/\/localhost:\d+\/macros\/s\/[\w-]+\/exec$/.test(this.config.endpoint);
  }
}

/** File → base64 (without the data: prefix). */
function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
