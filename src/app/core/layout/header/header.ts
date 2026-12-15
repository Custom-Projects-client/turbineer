import { ChangeDetectionStrategy, Component, DestroyRef, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PRIMARY_NAV, REQUEST_MANPOWER } from '../../data/navigation.data';
import { ANNOUNCEMENTS, HEAD_OFFICE, WHATSAPP_URL } from '../../data/company.data';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'closeAll()',
    '[class.is-solid]': 'solid()',
    '[class.is-compact]': 'scrolled()',
  },
})
export class Header {
  protected readonly nav = PRIMARY_NAV;
  protected readonly cta = REQUEST_MANPOWER;
  protected readonly announcements = ANNOUNCEMENTS;
  protected readonly office = HEAD_OFFICE;
  protected readonly tel = HEAD_OFFICE.phone.replace(/[^\d+]/g, '');
  protected readonly whatsapp = WHATSAPP_URL;
  protected readonly scrolled = signal(false);
  protected readonly activeMega = signal<number | null>(null);
  protected readonly mobileOpen = signal(false);
  protected readonly mobileExpanded = signal<number | null>(null);

  protected readonly solid = computed(() => this.scrolled() || this.activeMega() !== null || this.mobileOpen());

  private closeTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const document = inject(DOCUMENT);

    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.closeAll());

    // Lock page scroll while the mobile menu is open.
    effect(() => document.body.classList.toggle('no-scroll', this.mobileOpen()));

    this.onScroll();
  }

  protected onScroll(): void {
    this.scrolled.set(typeof window !== 'undefined' && window.scrollY > 40);
  }

  protected openMega(index: number): void {
    clearTimeout(this.closeTimer);
    this.activeMega.set(this.nav[index].children ? index : null);
  }

  protected scheduleClose(): void {
    clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => this.activeMega.set(null), 160);
  }

  protected onFocusOut(event: FocusEvent, item: HTMLElement): void {
    if (!item.contains(event.relatedTarget as Node | null)) this.activeMega.set(null);
  }

  protected toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }

  protected toggleMobileSection(index: number): void {
    this.mobileExpanded.update((v) => (v === index ? null : index));
  }

  protected closeAll(): void {
    clearTimeout(this.closeTimer);
    this.activeMega.set(null);
    this.mobileOpen.set(false);
    this.mobileExpanded.set(null);
  }
}
