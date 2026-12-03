import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroSlide } from '../../../core/models/content.models';
import { Icon } from '../../../shared/components/icon/icon';
import { Breakpoint } from '../../../core/services/breakpoint';

/**
 * Full-screen home hero (reference: `.home .banner` Owl carousel) rebuilt as a
 * signal-driven cross-fade slider with autoplay, swipe, keyboard and pause control.
 */
@Component({
  selector: 'app-hero-carousel',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-carousel.html',
  styleUrl: './hero-carousel.scss',
  host: {
    '(mouseenter)': 'hovering.set(true)',
    '(mouseleave)': 'hovering.set(false)',
    '(keydown.arrowLeft)': 'prev()',
    '(keydown.arrowRight)': 'next()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerup)': 'onPointerUp($event)',
  },
})
export class HeroCarousel {
  readonly slides = input.required<HeroSlide[]>();
  readonly interval = input(7000);

  /** Art-directed slides: only the image for the current breakpoint is requested. */
  protected readonly isMobile = inject(Breakpoint).isMobile;

  protected readonly current = signal(0);
  protected readonly paused = signal(false);
  protected readonly hovering = signal(false);
  /** Bumped on every slide change to restart the CSS progress animation. */
  protected readonly cycle = signal(0);

  private timer?: ReturnType<typeof setInterval>;
  private pointerStartX: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.paused.set(true);
      this.restart();
    });
    destroyRef.onDestroy(() => clearInterval(this.timer));
  }

  protected goTo(index: number): void {
    const count = this.slides().length;
    this.current.set((index + count) % count);
    this.cycle.update((c) => c + 1);
    this.restart();
  }

  protected next(): void {
    this.goTo(this.current() + 1);
  }

  protected prev(): void {
    this.goTo(this.current() - 1);
  }

  protected togglePause(): void {
    this.paused.update((p) => !p);
    this.restart();
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) return;
    const delta = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(delta) > 60) delta < 0 ? this.next() : this.prev();
  }

  private restart(): void {
    clearInterval(this.timer);
    if (this.paused()) return;
    this.timer = setInterval(() => {
      if (!this.hovering() && document.visibilityState === 'visible') this.next();
    }, this.interval());
  }
}
