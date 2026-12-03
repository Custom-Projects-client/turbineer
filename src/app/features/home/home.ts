import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY_STATS, ENGINEER_SPECIALISATIONS, EQUIPMENT, HERO_SLIDES, SERVICE_STEPS } from '../../core/data/company.data';
import { INDUSTRIES } from '../../core/data/industries.data';
import { HeroCarousel } from './hero-carousel/hero-carousel';
import { Icon } from '../../shared/components/icon/icon';
import { IndustryCard } from '../../shared/components/industry-card/industry-card';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { QuoteCta } from '../../shared/components/quote-cta/quote-cta';
import { Reveal } from '../../shared/directives/reveal';
import { CountUp } from '../../shared/directives/count-up';

@Component({
  selector: 'app-home',
  imports: [RouterLink, HeroCarousel, Icon, IndustryCard, SectionHeading, QuoteCta, Reveal, CountUp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly slides = HERO_SLIDES;
  protected readonly stats = COMPANY_STATS;
  protected readonly equipment = EQUIPMENT;
  protected readonly industries = INDUSTRIES;
  protected readonly steps = SERVICE_STEPS;
  protected readonly specialisations = ENGINEER_SPECIALISATIONS.length;

  /** Translucent tiles over the "Equipment expertise" image. */
  protected readonly mosaic = [0, 0.18, 0, 0.32, 0, 0.12, 0, 0, 0];
}
