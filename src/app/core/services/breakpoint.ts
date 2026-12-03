import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/** Mirrors the mobile breakpoint (`max-width: 767px`) as a signal for art-directed images. */
@Injectable({ providedIn: 'root' })
export class Breakpoint {
  private readonly query = inject(DOCUMENT).defaultView?.matchMedia('(max-width: 767px)');
  private readonly mobileState = signal(this.query?.matches ?? false);

  readonly isMobile = this.mobileState.asReadonly();

  constructor() {
    this.query?.addEventListener('change', (e) => this.mobileState.set(e.matches));
  }
}
