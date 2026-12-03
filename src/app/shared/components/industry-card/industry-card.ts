import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Industry } from '../../../core/models/content.models';

/** Image card summarising one industry served; links to its section on the Industries page. */
@Component({
  selector: 'app-industry-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/industries" [fragment]="industry().id">
      <article class="industry">
        <div class="industry__media">
          <img [src]="industry().image.src" [alt]="industry().image.alt" loading="lazy" decoding="async" />
          <span class="industry__status">{{ industry().short }}</span>
        </div>
        <div class="industry__body">
          <p class="industry__tech">{{ industry().focus }}</p>
          <h3 class="industry__name">{{ industry().name }}</h3>
          <p class="industry__summary">{{ industry().summary }}</p>
          <dl class="industry__meta">
            <div>
              <dt>Key equipment</dt>
              <dd>{{ industry().keyEquipment }}</dd>
            </div>
            <div>
              <dt>Support</dt>
              <dd>{{ industry().supportType }}</dd>
            </div>
          </dl>
        </div>
      </article>
    </a>
  `,
  styleUrl: './industry-card.scss',
})
export class IndustryCard {
  readonly industry = input.required<Industry>();
}
