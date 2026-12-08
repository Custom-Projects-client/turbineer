import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ENGINEER_SPECIALISATIONS, HEAD_OFFICE, SERVICES } from '../../core/data/company.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Icon, IconName } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';
import { ApplicationForm } from './application-form/application-form';

@Component({
  selector: 'app-careers',
  imports: [RouterLink, PageBanner, SectionHeading, Icon, Reveal, ApplicationForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './careers.html',
  styleUrl: './careers.scss',
})
export class Careers {
  protected readonly banner = {
    src: 'assets/images/sections/engineers-bg.webp',
    alt: 'Engineer reviewing documents beside industrial process equipment',
  };

  protected readonly office = HEAD_OFFICE;
  protected readonly specialisations = ENGINEER_SPECIALISATIONS;
  protected readonly roleGroups = SERVICES.map((s) => ({ title: s.title, icon: s.icon, roles: s.roles, id: s.id }));

  /** Company profile: what is verified before deployment (Why Turbineer → Compliance & certification). */
  protected readonly verification: { title: string; icon: IconName; text: string }[] = [
    { title: 'Technical qualifications', icon: 'award', text: 'Your relevant engineering or technical qualifications.' },
    { title: 'OEM certifications', icon: 'clipboard', text: 'Any OEM training or certifications for the equipment you have worked on.' },
    { title: 'Industry experience', icon: 'factory', text: 'Your experience in power generation, oil & gas or petrochemical environments.' },
    { title: 'Site HSE requirements', icon: 'shield', text: 'Safety training and site-specific HSE requirements you meet.' },
  ];
}
