import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY, ENQUIRY_CHECKLIST, HEAD_OFFICE, SCOPE_NOTE } from '../../core/data/company.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Icon, IconName } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';
import { ManpowerForm } from './manpower-form/manpower-form';
import { ContactForm } from './contact-form/contact-form';

@Component({
  selector: 'app-contact',
  imports: [RouterLink, PageBanner, SectionHeading, CtaBand, Icon, Reveal, ManpowerForm, ContactForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  /** `?service=turbine|compressor|pump|seal` (bound by the router) pre-selects the equipment type. */
  readonly service = input<string>();

  protected readonly banner = {
    src: 'assets/images/banners/contact.webp',
    mobileSrc: 'assets/images/banners/contact-mobile.webp',
    alt: 'Engineer in high-visibility clothing operating an industrial valve',
  };

  protected readonly company = COMPANY;
  protected readonly office = HEAD_OFFICE;
  protected readonly tel = HEAD_OFFICE.phone.replace(/[^\d+]/g, '');
  protected readonly checklist = ENQUIRY_CHECKLIST;
  protected readonly scopeNote = SCOPE_NOTE;

  protected readonly channels: { title: string; icon: IconName; label: string; href?: string }[] = [
    { title: 'Email', icon: 'mail', label: HEAD_OFFICE.email, href: `mailto:${HEAD_OFFICE.email}` },
    { title: 'Phone / WhatsApp', icon: 'phone', label: HEAD_OFFICE.phone, href: `tel:${this.tel}` },
    { title: 'Head office', icon: 'map-pin', label: HEAD_OFFICE.address },
  ];

  protected readonly routes: { label: string; title: string; text: string; cta: string; route: string; fragment?: string }[] = [
    {
      label: 'For clients',
      title: 'Request Manpower',
      text: 'Specialist manpower for turbines, compressors, pumps and mechanical seals.',
      cta: 'Send a manpower enquiry',
      route: '/contact',
      fragment: 'manpower-enquiry',
    },
    {
      label: 'General',
      title: 'General enquiry',
      text: 'Any other question for the Turbineer team.',
      cta: 'Send a message',
      route: '/contact',
      fragment: 'general-enquiry',
    },
    {
      label: 'For engineers',
      title: 'Careers',
      text: 'Engineers and technical professionals can apply on the Careers page.',
      cta: 'Apply on the Careers page',
      route: '/careers',
      fragment: 'apply',
    },
  ];
}
