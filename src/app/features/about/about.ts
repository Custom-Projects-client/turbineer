import { ChangeDetectionStrategy, Component } from '@angular/core';
import { COMPANY, DISCIPLINES, EQUIPMENT, REASONS } from '../../core/data/company.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { QuoteCta } from '../../shared/components/quote-cta/quote-cta';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [PageBanner, SectionHeading, QuoteCta, Icon, Reveal],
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
  protected readonly disciplines = DISCIPLINES;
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
