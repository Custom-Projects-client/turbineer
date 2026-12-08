import { NavItem, NavLink } from '../models/content.models';

/** Header CTA (Turbineer_Final Correction.pdf §8). */
export const REQUEST_MANPOWER: NavLink = { label: 'Request Manpower', route: '/contact', fragment: 'manpower-enquiry' };

/** Services dropdown — the four specialist categories (PDF §3, §8). */
export const SERVICE_LINKS: NavLink[] = [
  { label: 'Turbine Specialists', description: 'Gas and steam turbine manpower', route: '/services', fragment: 'turbine-specialists' },
  { label: 'Compressor Specialists', description: 'Centrifugal compressor manpower', route: '/services', fragment: 'compressor-specialists' },
  { label: 'Pump Technicians', description: 'Industrial pump manpower', route: '/services', fragment: 'pump-technicians' },
  { label: 'Mechanical Seal Experts', description: 'Seal-related technical manpower', route: '/services', fragment: 'mechanical-seal-experts' },
];

/** Home | About Us | Services | Industries | Careers | Contact Us (PDF §8). */
export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', route: '/', exact: true },
  { label: 'About Us', route: '/about' },
  {
    label: 'Services',
    route: '/services',
    overviewLabel: 'Our Services',
    children: SERVICE_LINKS,
    feature: {
      title: 'Specialist manpower for critical rotating equipment.',
      text: 'Turbines, compressors, pumps and mechanical seals.',
      image: 'assets/images/services/turbine-rotor.webp',
      route: '/services',
      cta: 'Explore Specialist Services',
    },
  },
  { label: 'Industries', route: '/industries' },
  { label: 'Careers', route: '/careers' },
  { label: 'Contact Us', route: '/contact' },
];

/** Footer: Company · Services · Industries (+ verified contact details, PDF §8). */
export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: 'Company',
    links: [
      { label: 'About Us', route: '/about' },
      { label: 'Careers', route: '/careers' },
      { label: 'Contact Us', route: '/contact' },
      { label: 'Request Manpower', route: '/contact', fragment: 'manpower-enquiry' },
    ],
  },
  {
    title: 'Services',
    links: SERVICE_LINKS.map(({ label, route, fragment }) => ({ label, route, fragment })),
  },
  {
    title: 'Industries',
    links: [
      { label: 'Power Generation', route: '/industries', fragment: 'power-generation' },
      { label: 'Oil & Gas', route: '/industries', fragment: 'oil-gas' },
      { label: 'Petrochemical', route: '/industries', fragment: 'petrochemical' },
    ],
  },
];
