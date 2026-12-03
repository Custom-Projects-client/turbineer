import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponsiveImage } from '../../../core/models/content.models';
import { Breakpoint } from '../../../core/services/breakpoint';

export interface BannerStat {
  value: string;
  label: string;
}

/**
 * Inner-page hero: full-bleed image, breadcrumb, title and the signature
 * 3×3 translucent purple mosaic from the reference design (optionally carrying key figures).
 */
@Component({
  selector: 'app-page-banner',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-banner.html',
  styleUrl: './page-banner.scss',
})
export class PageBanner {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly image = input.required<ResponsiveImage>();
  readonly parent = input<string>();
  readonly stats = input<BannerStat[]>([]);

  private readonly breakpoint = inject(Breakpoint);

  /** Art-directed source: only the image for the current breakpoint is requested. */
  protected readonly src = computed(() => {
    const img = this.image();
    return this.breakpoint.isMobile() && img.mobileSrc ? img.mobileSrc : img.src;
  });

  /** Nine mosaic tiles; the last row carries up to three stats. */
  protected readonly tiles = computed(() => {
    const stats = this.stats();
    const opacities = [0, 0, 0.2, 0, 0.1, 0.3, 0.1, 0.4, 1];
    return opacities.map((opacity, i) => ({
      opacity,
      stat: i >= 6 ? stats[i - 6] : undefined,
    }));
  });
}
