import { afterNextRender, ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { Location, ViewportScroller } from '@angular/common';
import { Router, RouterOutlet, Scroll } from '@angular/router';
import { Seo } from './core/services/seo';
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
    inject(Seo).init();

    // Links such as /services#pump-technicians or /contact?service=turbine scroll to (and
    // pre-fill) the right section; once that is done the address bar is tidied to the plain
    // page URL (/services, /contact).
    const location = inject(Location);
    inject(Router).events.subscribe((event) => {
      if (!(event instanceof Scroll)) return;
      setTimeout(() => {
        const full = location.path(true);
        const plain = full.split(/[?#]/)[0] || '/';
        if (full !== plain) location.replaceState(plain);
      });
    });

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
