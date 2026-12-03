import { IconName } from '../../shared/components/icon/icon';

/** A responsive image with an optional art-directed mobile source. */
export interface ResponsiveImage {
  src: string;
  mobileSrc?: string;
  alt: string;
}

export interface NavLink {
  label: string;
  description?: string;
  route: string;
  fragment?: string;
}

export interface NavItem {
  label: string;
  route: string;
  /** Match the route exactly when highlighting the active link (used for Home). */
  exact?: boolean;
  /** Sub links rendered inside the mega menu. */
  children?: NavLink[];
  /** Highlight card shown on the right of the mega menu. */
  feature?: {
    title: string;
    text: string;
    image: string;
    route: string;
    cta: string;
  };
}

export interface Stat {
  value: number;
  /** Number of decimals rendered by the count-up animation. */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  icon?: IconName;
}

export interface HeroSlide {
  /** Small line above the title. */
  eyebrow?: string;
  title: string;
  text: string;
  image: ResponsiveImage;
  cta: { label: string; route: string; fragment?: string };
}

/** One rotating-equipment category (PDF §2). */
export interface Equipment {
  id: string;
  name: string;
  icon: IconName;
  text: string;
  capabilities?: string[];
}

/** A group of specialist roles (PDF §3). */
export interface Discipline {
  title: string;
  text: string;
  image: ResponsiveImage;
  roles: string[];
}

/** An industry served (PDF §4). */
export interface Industry {
  id: string;
  name: string;
  short: string;
  /** Sub-heading from the PDF, e.g. "Turbines, Generators & Auxiliary Systems". */
  focus: string;
  summary: string;
  body: string[];
  image: ResponsiveImage;
  keyEquipment: string;
  supportType: string;
  supportAreas: string[];
  equipment: string[];
  capabilities: string[];
  specialists: string[];
}

export interface Reason {
  title: string;
  text: string;
  icon: IconName;
}

export interface ServiceStep {
  title: string;
  text: string;
}

export interface Office {
  name: string;
  phone: string;
  email: string;
  address: string;
}
