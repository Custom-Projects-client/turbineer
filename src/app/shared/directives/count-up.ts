import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { ViewportObserver } from '../../core/services/viewport-observer';

/**
 * Animates a number from 0 to its target value when it scrolls into view.
 * The final formatted value is rendered immediately so content is never empty
 * (and screen readers / no-JS crawlers see the real figure).
 */
@Directive({ selector: '[appCountUp]' })
export class CountUp {
  readonly value = input.required<number>({ alias: 'appCountUp' });
  readonly decimals = input(0);
  readonly prefix = input('');
  readonly suffix = input('');
  readonly duration = input(1800);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private frame = 0;

  constructor() {
    const viewport = inject(ViewportObserver);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.render(this.value());
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      this.render(0);
      const release = viewport.observeOnce(this.el, () => this.animate());
      destroyRef.onDestroy(() => {
        release();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  private animate(): void {
    const target = this.value();
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / this.duration(), 1);
      const eased = 1 - Math.pow(1 - t, 4);
      this.render(target * eased);
      if (t < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  private render(n: number): void {
    const formatted = n.toLocaleString('en-US', {
      minimumFractionDigits: this.decimals(),
      maximumFractionDigits: this.decimals(),
    });
    this.el.textContent = `${this.prefix()}${formatted}${this.suffix()}`;
  }
}
