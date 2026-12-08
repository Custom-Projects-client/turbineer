import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY, EQUIPMENT, REASONS, SCOPE_NOTE, SERVICE_STEPS, SPECIALIST_ROLES } from '../../core/data/company.data';
import { INDUSTRIES } from '../../core/data/industries.data';
import { IndustryCard } from '../../shared/components/industry-card/industry-card';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [RouterLink, PageBanner, SectionHeading, CtaBand, Icon, Reveal, IndustryCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly banner = {
    src: 'assets/images/banners/about.webp',
    mobileSrc: 'assets/images/banners/about-mobile.webp',
    alt: 'Turbine generator set in a power station turbine hall',
  };

  protected readonly company = COMPANY;
  protected readonly equipment = EQUIPMENT;
  protected readonly industries = INDUSTRIES;
  protected readonly steps = SERVICE_STEPS;
  protected readonly scopeNote = SCOPE_NOTE;
  protected readonly roleCount = String(SPECIALIST_ROLES.length);

  /** Derived from the company profile's industries and engagement types. */
  protected readonly customers = [
    'Power generation operators — combined-cycle, steam-driven, baseload and peaking plants',
    'Oil and gas refinery operators',
    'Petrochemical plant operators',
    'Organisations planning projects, shutdowns, turnarounds or maintenance programmes',
  ];
  protected readonly reasons = REASONS;

  /** PDF §1 headline: "Global Expertise. Precision Manpower. Operational Excellence." */
  protected readonly pillars = [
    {
      title: 'Global expertise',
      text: 'We deploy qualified and experienced rotating equipment specialists to support critical industrial operations worldwide.',
    },
    {
      title: 'Precision manpower',
      text: 'We connect businesses with the technical expertise required for turbines, compressors, pumps and mechanical seals.',
    },
    {
      title: 'Operational excellence',
      text: 'Our people help maintain operational reliability and maximise equipment performance — when uptime is non-negotiable.',
    },
  ];
}
