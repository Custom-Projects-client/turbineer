import { afterNextRender, ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Header } from './core/layout/header/header';
import { Footer } from './core/layout/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-header />
    <main id="main-content" tabindex="-1">
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: `
    main {
      display: block;
      min-height: 60vh;
      outline: none;
      /* Contain slide-in reveal offsets without creating a scroll container (keeps position: sticky working). */
      overflow-x: clip;
    }
  `,
})
export class App {
  constructor() {
    // Keep fragment targets clear of the fixed header when navigating to #anchors.
    inject(ViewportScroller).setOffset([0, 88]);

    // Fade out the logo loader (src/index.html) once the first page has rendered and the
    // fonts are ready. It stays up for at least 2 seconds.
    const doc = inject(DOCUMENT);
    afterNextRender(async () => {
      const loader = doc.getElementById('app-loader');
      if (!loader) return;
      await Promise.race([doc.fonts?.ready, new Promise((r) => setTimeout(r, 2000))]);
      const wait = Math.max(0, 2000 - performance.now());
      setTimeout(() => {
        loader.classList.add('is-done');
        setTimeout(() => loader.remove(), 600);
      }, wait);
    });
  }
}
