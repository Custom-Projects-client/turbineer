import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import { Reveal } from '../../directives/reveal';

/**
 * Closing call-to-action band (reference: `.generic-cta`) — lavender background,
 * quote mark, statement with emphasised fragments (`<strong>` via content projection).
 */
@Component({
  selector: 'app-quote-cta',
  imports: [RouterLink, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta">
      <div class="wrapper cta__inner">
        <div class="cta__statement" appReveal>
          <img src="assets/images/icons/quotes.svg" alt="" width="72" height="72" />
          <p><ng-content /></p>
        </div>
        @if (ctaLabel()) {
          <a class="btn btn--dark" [routerLink]="ctaRoute()" [fragment]="ctaFragment()" appReveal="150">
            {{ ctaLabel() }}
            <app-icon name="arrow-right" [size]="18" />
          </a>
        }
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    @use 'mixins' as *;

    .cta {
      position: relative;
      padding-block: clamp(3.5rem, 2.5rem + 4vw, 5.5rem);
      background: $lavender url('/assets/images/sections/quotes-overlay.png') no-repeat 88% 100% / 360px;
      overflow: hidden;
    }

    .cta__inner {
      display: flex;
      flex-direction: column;
      gap: 2rem;

      @include up(lg) {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }
    }

    .cta__statement {
      display: flex;
      align-items: flex-start;
      gap: 1.5rem;
      max-width: 880px;

      img {
        width: clamp(52px, 6vw, 84px);
        height: auto;
        flex-shrink: 0;
      }

      p {
        margin: 0;
        font-family: $font-display-light;
        font-size: clamp(1.35rem, 1rem + 1.2vw, 2rem);
        line-height: 1.35;
        color: $plum;
      }

      ::ng-deep strong {
        font-family: $font-display-bold;
        font-weight: 400;
        color: $purple;
      }
    }
  `,
})
export class QuoteCta {
  readonly ctaLabel = input('');
  readonly ctaRoute = input('/contact-us');
  readonly ctaFragment = input<string | undefined>(undefined);
}
