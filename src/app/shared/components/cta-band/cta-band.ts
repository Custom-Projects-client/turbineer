import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import { Reveal } from '../../directives/reveal';

export interface CtaLink {
  label: string;
  route: string;
  fragment?: string;
}

/**
 * Closing call-to-action band used at the end of every page: navy, blueprint pattern,
 * Request Manpower as the primary action (Correction PDF §2, §8).
 */
@Component({
  selector: 'app-cta-band',
  imports: [RouterLink, Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta-band blueprint">
      <div class="wrapper cta-band__inner">
        <div class="cta-band__copy" appReveal>
          <p class="eyebrow eyebrow--light">{{ eyebrow() }}</p>
          <h2 class="cta-band__title">{{ title() }}</h2>
          <p class="cta-band__text">{{ text() }}</p>
        </div>
        <div class="cta-band__actions" appReveal="150">
          <a class="btn btn--primary" [routerLink]="primary().route" [fragment]="primary().fragment">
            {{ primary().label }}
            <app-icon name="arrow-right" [size]="18" />
          </a>
          @if (secondary(); as second) {
            <a class="btn btn--outline-light" [routerLink]="second.route" [fragment]="second.fragment">{{ second.label }}</a>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    @use 'mixins' as *;

    .cta-band {
      padding-block: clamp(3.5rem, 2.5rem + 4vw, 5.5rem);
      color: rgba($white, 0.78);
      border-top: 4px solid $orange;
    }

    .cta-band__inner {
      position: relative;
      display: grid;
      gap: 2rem;
      align-items: center;

      @include up(lg) {
        grid-template-columns: 1.4fr auto;
        gap: 4rem;
      }
    }

    .cta-band__title {
      max-width: 760px;
      margin: 0 0 0.9rem;
      font-family: $font-display;
      font-size: clamp(1.6rem, 1.2rem + 1.5vw, 2.4rem);
      line-height: 1.2;
      color: $white;
    }

    .cta-band__text {
      max-width: 640px;
      margin: 0;
      font-size: 1.0625rem;
    }

    .cta-band__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;

      @include up(lg) {
        justify-content: flex-end;
      }
    }
  `,
})
export class CtaBand {
  readonly eyebrow = input('Request Manpower');
  readonly title = input('Need specialist manpower for critical rotating equipment?');
  readonly text = input('Tell us the equipment, roles, headcount, work location and required date — the team will review your requirement.');
  readonly primary = input<CtaLink>({ label: 'Request Manpower', route: '/contact', fragment: 'manpower-enquiry' });
  readonly secondary = input<CtaLink | null>({ label: 'Contact Us', route: '/contact', fragment: 'general-enquiry' });
}
