import { Injectable } from '@angular/core';

type Callback = () => void;

/**
 * Single shared IntersectionObserver for all scroll-triggered effects.
 * Each element is observed once and released after it first enters the viewport.
 *
 * Safety net: if the user jumps past content (End key, anchor link, fast fling) the
 * observer may never see it intersect, so a rAF-throttled scroll check also releases
 * any pending element that is already above the bottom of the viewport.
 */
@Injectable({ providedIn: 'root' })
export class ViewportObserver {
  private readonly pending = new Map<Element, Callback>();
  private observer?: IntersectionObserver;
  private listening = false;
  private frame = 0;

  observeOnce(element: Element, callback: Callback): () => void {
    if (typeof IntersectionObserver === 'undefined') {
      callback();
      return () => undefined;
    }
    this.observer ??= new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => this.release(e.target)),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    this.pending.set(element, callback);
    this.observer.observe(element);
    this.listen();
    return () => this.unobserve(element);
  }

  private listen(): void {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener('scroll', this.onScroll, { passive: true });
  }

  private readonly onScroll = (): void => {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const bottom = window.innerHeight;
      for (const element of [...this.pending.keys()]) {
        if (element.getBoundingClientRect().top < bottom) this.release(element);
      }
    });
  };

  private release(element: Element): void {
    const callback = this.pending.get(element);
    this.unobserve(element);
    callback?.();
  }

  private unobserve(element: Element): void {
    this.pending.delete(element);
    this.observer?.unobserve(element);
  }
}
