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
  /** Sub links rendered inside the dropdown. */
  children?: NavLink[];
  /** Label of the dropdown's overview link (defaults to "Overview"). */
  overviewLabel?: string;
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
  /** Optional second, outlined button. */
  secondaryCta?: { label: string; route: string; fragment?: string };
}

/** One of the four specialist service categories (Turbineer_Final Correction.pdf §3). */
export interface Service {
  id: string;
  /** Key used to pre-select the equipment type in the manpower enquiry form. */
  key: string;
  title: string;
  icon: IconName;
  /** Short card copy. */
  summary: string;
  /** Longer description from the company profile. */
  description: string[];
  image: ResponsiveImage;
  specialisms: string[];
  capabilities: string[];
  roles: string[];
  equipment: string[];
}

/** One rotating-equipment category (PDF §2). */
export interface Equipment {
  id: string;
  name: string;
  icon: IconName;
  text: string;
  capabilities?: string[];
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
