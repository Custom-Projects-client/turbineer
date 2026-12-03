import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input, numberAttribute } from '@angular/core';
import { ViewportObserver } from '../../core/services/viewport-observer';

/**
 * Fades/slides an element in the first time it scrolls into view.
 * Usage: `<div appReveal>`, `<div [appReveal]="120" data-reveal="left">` (delay in ms).
 * Visual states live in `styles/_animations.scss`.
 */
@Directive({
  selector: '[appReveal]',
  host: { '[style.--reveal-delay.ms]': 'delay()' },
})
export class Reveal {
  readonly delay = input(0, { alias: 'appReveal', transform: (v: unknown) => numberAttribute(v, 0) });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const viewport = inject(ViewportObserver);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const release = viewport.observeOnce(host, () => host.classList.add('is-visible'));
      destroyRef.onDestroy(release);
    });
  }
}
