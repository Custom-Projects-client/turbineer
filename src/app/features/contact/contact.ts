import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, Scroll } from '@angular/router';
import { COMPANY, ENGINEER_SPECIALISATIONS, HEAD_OFFICE, MANPOWER_SOLUTIONS } from '../../core/data/company.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { QuoteCta } from '../../shared/components/quote-cta/quote-cta';
import { Icon, IconName } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';
import { ApplicationForm } from './application-form/application-form';

type EnquiryKey = 'project' | 'manpower' | 'shutdown' | 'general';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, RouterLink, PageBanner, SectionHeading, QuoteCta, Icon, Reveal, ApplicationForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  /** `?enquiry=` query parameter (bound by the router) pre-selects the enquiry type. */
  readonly enquiry = input<string>();

  protected readonly banner = {
    src: 'assets/images/banners/contact.webp',
    mobileSrc: 'assets/images/banners/contact-mobile.webp',
    alt: 'Engineer in high-visibility clothing operating an industrial valve',
  };

  protected readonly company = COMPANY;
  protected readonly office = HEAD_OFFICE;
  protected readonly tel = HEAD_OFFICE.phone.replace(/[^\d+]/g, '');
  protected readonly solutions = MANPOWER_SOLUTIONS;
  protected readonly specialisations = ENGINEER_SPECIALISATIONS;

  protected readonly channels: { title: string; icon: IconName; label: string; href?: string }[] = [
    { title: 'Email', icon: 'mail', label: HEAD_OFFICE.email, href: `mailto:${HEAD_OFFICE.email}` },
    { title: 'Telephone', icon: 'phone', label: HEAD_OFFICE.phone, href: `tel:${this.tel}` },
    { title: 'Head office', icon: 'map-pin', label: HEAD_OFFICE.address },
  ];

  protected readonly enquiryTypes: { key: EnquiryKey; label: string }[] = [
    { key: 'project', label: 'Project enquiry' },
    { key: 'manpower', label: 'Manpower requirement / staffing request' },
    { key: 'shutdown', label: 'Shutdown, turnaround or maintenance programme' },
    { key: 'general', label: 'General enquiry' },
  ];

  protected readonly enquiryCards: { key: string; fragment: 'inquiry' | 'apply'; label: string; title: string; text: string; cta: string }[] = [
    {
      key: 'project',
      fragment: 'inquiry',
      label: 'Project enquiries',
      title: 'Projects',
      text: 'Discuss equipment specifications, project scope, technical requirements, location and duration.',
      cta: 'Start a project enquiry',
    },
    {
      key: 'manpower',
      fragment: 'inquiry',
      label: 'Manpower requirements',
      title: 'Staffing',
      text: 'Hire turbine, compressor, pump and mechanical seal specialists for your operations.',
      cta: 'Submit a staffing request',
    },
    {
      key: 'shutdown',
      fragment: 'inquiry',
      label: 'Shutdowns & turnarounds',
      title: 'Maintenance',
      text: 'Specialist support for planned shutdowns, turnarounds and maintenance programmes.',
      cta: 'Request support',
    },
    {
      key: 'engineer',
      fragment: 'apply',
      label: 'Engineers & professionals',
      title: 'Careers',
      text: 'Register your experience, qualifications, certifications and availability for global opportunities.',
      cta: 'Submit your CV',
    },
  ];

  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    enquiryType: ['', Validators.required],
    firstName: ['', [Validators.required, Validators.maxLength(60)]],
    lastName: ['', [Validators.required, Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.pattern(/^[+\d\s()-]{6,20}$/)],
    company: [''],
    location: [''],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    consent: [false, Validators.requiredTrue],
  });

  protected readonly submitted = signal(false);

  constructor() {
    // Links such as /contact#apply or /contact?enquiry=project#inquiry scroll to (and pre-fill)
    // the right form; once that is done the address bar is tidied back to plain /contact.
    const location = inject(Location);
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (!(event instanceof Scroll)) return;
        setTimeout(() => {
          if (location.path(true).startsWith('/contact') && location.path(true) !== '/contact') {
            location.replaceState('/contact');
          }
        });
      });

    // Pre-select the enquiry type from the URL.
    effect(() => {
      const key = this.enquiry();
      if (key && this.enquiryTypes.some((t) => t.key === key)) {
        this.submitted.set(false);
        this.form.controls.enquiryType.setValue(key);
      }
    });
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  /** Static site: no data is sent anywhere — we only confirm receipt in the UI. */
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.set(true);
    this.form.reset();
  }

  protected newInquiry(): void {
    this.submitted.set(false);
  }
}
