import { ChangeDetectionStrategy, Component } from '@angular/core';
import { INDUSTRIES } from '../../core/data/industries.data';
import { PageBanner } from '../../shared/components/page-banner/page-banner';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Icon } from '../../shared/components/icon/icon';
import { Reveal } from '../../shared/directives/reveal';

/**
 * Industries. The four service categories and the "Why Turbineer" points are covered on the
 * Services and Home pages, so this page stays focused on the three industries.
 */
@Component({
  selector: 'app-industries',
  imports: [PageBanner, CtaBand, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './industries.html',
  styleUrl: './industries.scss',
})
export class Industries {
  protected readonly banner = {
    src: 'assets/images/banners/industries.webp',
    mobileSrc: 'assets/images/banners/industries-mobile.webp',
    alt: '',
  };

  protected readonly industries = INDUSTRIES;
}
