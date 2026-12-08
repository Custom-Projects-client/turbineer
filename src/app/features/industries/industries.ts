import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { REASONS, SERVICES } from '../../core/data/company.data';
import { INDUSTRIES } from '../../core/data/industries.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-industries',
  imports: [RouterLink, PageBanner, SectionHeading, CtaBand, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './industries.html',
  styleUrl: './industries.scss',
})
export class Industries {
  protected readonly banner = {
    src: 'assets/images/banners/industries.webp',
    mobileSrc: 'assets/images/banners/industries-mobile.webp',
    alt: 'Power station cooling towers and transmission lines',
  };

  protected readonly industries = INDUSTRIES;

  /** The four specialist service categories. */
  protected readonly manpower = SERVICES;

  protected readonly reasons = REASONS.filter((r) => r.title !== 'Long-term partnerships');
}
