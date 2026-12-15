import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponsiveImage } from '../../../core/models/content.models';
import { Breakpoint } from '../../../core/services/breakpoint';

export interface BannerStat {
  value: string;
  label: string;
}

/**
 * Inner-page banner: navy band with an industrial illustration on the right, breadcrumb,
 * title, subtitle and an optional row of key figures.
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
}
