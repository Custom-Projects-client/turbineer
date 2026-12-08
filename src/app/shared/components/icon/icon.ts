import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface IconDef {
  paths: string[];
  /** Filled glyph (brand marks) instead of a stroked line icon. */
  filled?: boolean;
}

/** Circle helper expressed as a path so every glyph renders through one element type. */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

const ICONS = {
  'arrow-right': { paths: ['M5 12h14', 'm13 6 6 6-6 6'] },
  'arrow-left': { paths: ['M19 12H5', 'm11 18-6-6 6-6'] },
  'arrow-up-right': { paths: ['M7 17 17 7', 'M8 7h9v9'] },
  'chevron-down': { paths: ['m6 9 6 6 6-6'] },
  close: { paths: ['M6 6l12 12', 'M18 6 6 18'] },
  menu: { paths: ['M4 7h16', 'M4 12h16', 'M4 17h10'] },
  check: { paths: ['m5 12 5 5 9-10'] },
  mail: { paths: ['M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'm3 7 9 6 9-6'] },
  phone: {
    paths: [
      'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    ],
  },
  'map-pin': { paths: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z', circle(12, 10, 3)] },
  globe: { paths: [circle(12, 12, 10), 'M2 12h20', 'M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20'] },
  pause: { paths: ['M9 5v14', 'M15 5v14'] },
  play: { paths: ['M7 4v16l13-8z'] },
  fan: {
    paths: [
      'M10.83 16.38a6.08 6.08 0 0 1-8.62-7l5.41 1.45a6.08 6.08 0 0 1 7-8.62l-1.45 5.41a6.08 6.08 0 0 1 8.62 7l-5.41-1.45a6.08 6.08 0 0 1-7 8.62l1.45-5.41z',
      'M12 12v.01',
    ],
  },
  flame: {
    paths: [
      'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z',
    ],
  },
  gauge: { paths: ['m12 14 4-4', 'M3.34 19a10 10 0 1 1 17.32 0'] },
  droplet: { paths: ['M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z'] },
  seal: { paths: [circle(12, 12, 9.5), circle(12, 12, 4.5), 'M12 2.5v2', 'M12 19.5v2', 'M2.5 12h2', 'M19.5 12h2'] },
  cog: {
    paths: [
      circle(12, 12, 3.5),
      'M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3', 'm4.93 4.93 2.12 2.12', 'm16.95 16.95 2.12 2.12', 'm4.93 19.07 2.12-2.12', 'm16.95 7.05 2.12-2.12',
    ],
  },
  factory: {
    paths: ['M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z', 'M17 18h1', 'M12 18h1', 'M7 18h1'],
  },
  users: { paths: [circle(9, 7, 4), 'M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2', 'M16 3.13a4 4 0 0 1 0 7.75', 'M21 21v-2a4 4 0 0 0-3-3.85'] },
  zap: { paths: ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'] },
  shield: { paths: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'm9 12 2 2 4-4'] },
  award: { paths: [circle(12, 8, 6), 'M15.48 12.89 17 22l-5-3-5 3 1.52-9.11'] },
  handshake: {
    paths: [
      'm11 17 2 2a1 1 0 1 0 3-3',
      'm14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4',
      'm21 3 1 11h-2',
      'M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3',
      'M3 4h8',
    ],
  },
  target: { paths: [circle(12, 12, 10), circle(12, 12, 6), circle(12, 12, 2)] },
  wrench: {
    paths: [
      'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
    ],
  },
  clipboard: {
    paths: ['M9 2h6v4H9z', 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'm9 14 2 2 4-4'],
  },
  layers: { paths: ['m12 2 10 5-10 5L2 7z', 'm2 17 10 5 10-5', 'm2 12 10 5 10-5'] },
  file: { paths: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8'] },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;

/**
 * Lightweight inline SVG icon set — no icon-font dependency.
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'icon',
    'aria-hidden': 'true',
    '[style.--icon-size]': 'size() + "px"',
  },
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      [attr.fill]="def().filled ? 'currentColor' : 'none'"
      [attr.stroke]="def().filled ? 'none' : 'currentColor'"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @for (d of def().paths; track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      width: var(--icon-size);
      height: var(--icon-size);
      line-height: 0;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  readonly strokeWidth = input(2);

  protected readonly def = computed<IconDef>(() => ICONS[this.name()]);
}
