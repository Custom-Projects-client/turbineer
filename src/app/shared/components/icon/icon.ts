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
  whatsapp: {
    filled: true,
    paths: [
      'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.05 21.4h-.01a9.36 9.36 0 0 1-4.77-1.3l-.34-.2-3.55.93.95-3.46-.22-.36a9.35 9.35 0 0 1-1.43-4.99c0-5.17 4.21-9.38 9.39-9.38 2.5 0 4.86.98 6.63 2.75a9.32 9.32 0 0 1 2.74 6.64c0 5.17-4.21 9.38-9.39 9.38m7.98-17.36A11.2 11.2 0 0 0 12.05.75C5.83.75.77 5.8.77 12.03c0 1.99.52 3.93 1.51 5.64L.67 23.25l5.71-1.5a11.26 11.26 0 0 0 5.67 1.44h.01c6.22 0 11.28-5.06 11.28-11.28 0-3.01-1.17-5.85-3.31-7.98',
    ],
  },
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
