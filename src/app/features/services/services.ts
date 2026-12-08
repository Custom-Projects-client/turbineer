import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ENQUIRY_CHECKLIST, SCOPE_NOTE, SERVICES } from '../../core/data/company.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-services',
  imports: [RouterLink, PageBanner, SectionHeading, CtaBand, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services {
  protected readonly banner = {
    src: 'assets/images/hero/home-1.webp',
    mobileSrc: 'assets/images/hero/home-1-mobile.webp',
    alt: 'Gas turbine with its casing opened, showing the compressor blade rows',
  };

  protected readonly services = SERVICES;
  protected readonly checklist = ENQUIRY_CHECKLIST;
  protected readonly scopeNote = SCOPE_NOTE;
}
