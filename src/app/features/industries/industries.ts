import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { REASONS } from '../../core/data/company.data';
import { INDUSTRIES } from '../../core/data/industries.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { QuoteCta } from '../../shared/components/quote-cta/quote-cta';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

const IMG = 'assets/images/industries/';

@Component({
  selector: 'app-industries',
  imports: [RouterLink, PageBanner, SectionHeading, QuoteCta, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './industries.html',
  styleUrl: './industries.scss',
})
export class Industries {
  protected readonly banner = {
    src: 'assets/images/banners/industries.webp',
    mobileSrc: 'assets/images/banners/industries-mobile.webp',
    alt: 'Power station with cooling towers',
  };

  protected readonly industries = INDUSTRIES;

  /** PDF §7 "Our Manpower Solutions Cover". */
  protected readonly manpower = [
    { title: 'Gas and steam turbine specialists', image: `${IMG}manpower-turbine.webp`, alt: 'Technicians servicing a gas turbine' },
    { title: 'Centrifugal compressor engineers', image: `${IMG}manpower-compressor.webp`, alt: 'Compressor blade stages inside an opened casing' },
    { title: 'Pump technicians', image: `${IMG}manpower-pump.webp`, alt: 'Technician working on a pump casing' },
    { title: 'Mechanical seal experts', image: `${IMG}manpower-seal.webp`, alt: 'Cartridge mechanical seal and seal faces' },
    {
      title: 'Installation, commissioning, maintenance and overhaul specialists',
      image: `${IMG}manpower-installation.webp`,
      alt: 'Engineers in safety gear on an industrial site',
    },
  ];

  protected readonly reasons = REASONS.filter((r) => r.title !== 'Long-term partnerships');
}
