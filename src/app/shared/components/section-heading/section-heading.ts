import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Reveal } from '../../directives/reveal';

/**
 * Standard section header: eyebrow, display title, optional intro and an
 * action slot (`[sectionAction]`) aligned to the right on wide screens.
 */
@Component({
  selector: 'app-section-heading',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-light]': 'theme() === "light"',
    '[class.is-center]': 'align() === "center"',
  },
  template: `
    <div class="heading" appReveal>
      <div class="heading__text">
        @if (eyebrow()) {
          <p class="eyebrow" [class.eyebrow--light]="theme() === 'light'">{{ eyebrow() }}</p>
        }
        <h2 class="display-heading" [class.display-heading--light]="theme() === 'light'">{{ title() }}</h2>
        @if (intro()) {
          <p class="heading__intro">{{ intro() }}</p>
        }
      </div>
      <div class="heading__action">
        <ng-content select="[sectionAction]" />
      </div>
    </div>
  `,
  styles: `
    @use 'tokens' as *;
    @use 'mixins' as *;

    :host {
      display: block;
      margin-bottom: clamp(2rem, 1.5rem + 2vw, 3.25rem);
    }

    .heading {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;

      @include up(md) {
        flex-direction: row;
        align-items: flex-end;
        justify-content: space-between;
        gap: 3rem;
      }

      &__text {
        max-width: 760px;
      }

      &__intro {
        margin: 0;
        font-size: 1.0625rem;
        color: $text;
      }

      &__action:empty {
        display: none;
      }

      &__action {
        flex-shrink: 0;
      }
    }

    .display-heading {
      margin-bottom: 1rem;
    }

    :host(.is-light) .heading__intro {
      color: rgba($white, 0.8);
    }

    :host(.is-center) .heading {
      align-items: center;
      text-align: center;
      flex-direction: column;

      .heading__text {
        margin-inline: auto;
      }
    }
  `,
})
export class SectionHeading {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly intro = input('');
  readonly theme = input<'dark' | 'light'>('dark');
  readonly align = input<'start' | 'center'>('start');
}
