import { NavItem } from '../models/content.models';

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', route: '/', exact: true },
  {
    label: 'About',
    route: '/about',
    children: [
      { label: 'Who we are', description: 'Global expertise, precision manpower', route: '/about', fragment: 'who-we-are' },
      { label: 'Equipment expertise', description: 'Specialists across every critical machine', route: '/about', fragment: 'expertise' },
      { label: 'Technical disciplines', description: 'Rotating equipment engineering specialists', route: '/about', fragment: 'disciplines' },
      { label: 'Why Turbineer?', description: 'We don’t just fill positions', route: '/about', fragment: 'why-turbineer' },
      { label: 'Our commitment', description: 'Expertise you can depend on', route: '/about', fragment: 'commitment' },
    ],
    feature: {
      title: 'Global rotating equipment specialists.',
      text: 'Delivering the right expertise, at the right time, wherever it is needed.',
      image: 'assets/images/sections/mega-about.webp',
      route: '/about',
      cta: 'Discover Turbineer',
    },
  },
  {
    label: 'Industries',
    route: '/industries',
    children: [
      { label: 'Power generation', description: 'Turbines, generators & auxiliary systems', route: '/industries', fragment: 'power-generation' },
      { label: 'Petrochemical plants', description: 'Compressors, pumps & process equipment', route: '/industries', fragment: 'petrochemical-plants' },
      { label: 'Oil & gas refineries', description: 'Refinery rotating machinery', route: '/industries', fragment: 'oil-gas-refineries' },
      { label: 'Specialist manpower', description: 'Our manpower solutions', route: '/industries', fragment: 'manpower' },
    ],
    feature: {
      title: 'Built for demanding sectors.',
      text: 'Manpower solutions for critical industrial environments.',
      image: 'assets/images/sections/mega-industries.webp',
      route: '/industries',
      cta: 'Explore industries',
    },
  },
  { label: 'Contact', route: '/contact' },
];

export const FOOTER_COLUMNS: { title: string; links: { label: string; route: string; fragment?: string }[] }[] = [
  {
    title: 'Services',
    links: [
      { label: 'Turbine specialists', route: '/about', fragment: 'disciplines' },
      { label: 'Compressor specialists', route: '/about', fragment: 'disciplines' },
      { label: 'Pump technicians', route: '/about', fragment: 'disciplines' },
      { label: 'Mechanical seal experts', route: '/about', fragment: 'disciplines' },
    ],
  },
  {
    title: 'Industries',
    links: [
      { label: 'Power generation', route: '/industries', fragment: 'power-generation' },
      { label: 'Petrochemical plants', route: '/industries', fragment: 'petrochemical-plants' },
      { label: 'Oil & gas refineries', route: '/industries', fragment: 'oil-gas-refineries' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Home', route: '/' },
      { label: 'About us', route: '/about' },
      { label: 'Careers', route: '/contact', fragment: 'apply' },
      { label: 'Contact', route: '/contact' },
    ],
  },
];
