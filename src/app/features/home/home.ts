import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY_STATS, ENGINEER_SPECIALISATIONS, HERO_SLIDES, REASONS, SERVICE_STEPS, SERVICES } from '../../core/data/company.data';
import { INDUSTRIES } from '../../core/data/industries.data';
import { HeroCarousel } from './hero-carousel/hero-carousel';
import { Icon } from '../../shared/components/icon/icon';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { Reveal } from '../../shared/directives/reveal';
import { CountUp } from '../../shared/directives/count-up';

@Component({
  selector: 'app-home',
  imports: [RouterLink, HeroCarousel, Icon, SectionHeading, CtaBand, Reveal, CountUp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly slides = HERO_SLIDES;
  protected readonly stats = COMPANY_STATS;
  protected readonly services = SERVICES;
  protected readonly industries = INDUSTRIES;
  protected readonly steps = SERVICE_STEPS;
  protected readonly reasons = REASONS;
  protected readonly specialisations = ENGINEER_SPECIALISATIONS.length;
}
