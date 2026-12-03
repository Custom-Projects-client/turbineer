import { Discipline, Equipment, HeroSlide, Office, Reason, ServiceStep, Stat } from '../models/content.models';

/** All copy below is taken from the TURBINEER company profile (TURBINEER website.PDF). */

export const COMPANY = {
  name: 'Turbineer Industrial Services Private Limited',
  legalName: 'TURBINEER INDUSTRIAL SERVICES PRIVATE LIMITED',
  short: 'Turbineer',
  positioning: 'Global Rotating Equipment Specialists',
  tagline: 'Precision Manpower for Critical Rotating Equipment',
};

export const HEAD_OFFICE: Office = {
  name: 'Head Office',
  phone: '+91 95666 08816',
  email: 'turbineer_001@outlook.com',
  address: '38/1, Ward 5, PTR Colony, Uthamapalayam, Tamil Nadu, India – 625533',
};

const IMG = 'assets/images/';

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: 'Global Rotating Equipment Specialists',
    title: 'Precision manpower for critical rotating equipment.',
    text: 'Turbineer Industrial Services Private Limited deploys qualified and experienced rotating equipment specialists to support critical industrial operations worldwide.',
    image: {
      src: `${IMG}hero/home-1.webp`,
      mobileSrc: `${IMG}hero/home-1-mobile.webp`,
      alt: 'Gas turbine with its casing opened, showing the compressor blade rows',
    },
    cta: { label: 'Who we are', route: '/about' },
  },
  {
    eyebrow: 'Operational excellence',
    title: 'When uptime is non-negotiable, expertise makes the difference.',
    text: 'From turbine installation and commissioning to compressor overhauls and mechanical seal maintenance, we connect businesses with the technical expertise they need.',
    image: {
      src: `${IMG}hero/home-2.webp`,
      mobileSrc: `${IMG}hero/home-2-mobile.webp`,
      alt: 'Technician servicing the casing and piping of a gas turbine',
    },
    cta: { label: 'Our equipment expertise', route: '/about' },
  },
  {
    eyebrow: 'Industries we serve',
    title: 'Built for the world’s most demanding sectors.',
    text: 'Specialist manpower for power generation, petrochemical plants and oil & gas refineries — wherever critical rotating equipment operations demand it.',
    image: {
      src: `${IMG}hero/home-3.webp`,
      mobileSrc: `${IMG}hero/home-3-mobile.webp`,
      alt: 'Aerial view of a refinery and petrochemical complex',
    },
    cta: { label: 'Explore industries', route: '/industries' },
  },
  {
    eyebrow: 'For engineers & technical professionals',
    title: 'Join our global engineering network.',
    text: 'Experienced rotating equipment professionals: register your experience, qualifications, certifications and availability for global opportunities.',
    image: {
      src: `${IMG}hero/home-4.webp`,
      mobileSrc: `${IMG}hero/home-4-mobile.webp`,
      alt: 'Technician working on industrial process equipment and valves',
    },
    cta: { label: 'Submit your CV', route: '/contact', fragment: 'apply' },
  },
];

/** Factual counts of the capabilities described in the company profile. */
export const COMPANY_STATS: Stat[] = [
  { value: 5, label: 'Rotating equipment specialisms', icon: 'fan' },
  { value: 3, label: 'Core industries served', icon: 'factory' },
  { value: 3, label: 'Technical disciplines', icon: 'layers' },
  { value: 13, label: 'Specialist roles', icon: 'users' },
  { value: 5, label: 'Step service approach', icon: 'clipboard' },
];

export const EQUIPMENT: Equipment[] = [
  {
    id: 'steam-turbines',
    name: 'Steam turbines',
    icon: 'fan',
    text: 'Installation, commissioning, maintenance, and overhaul specialists for industrial and utility-scale steam turbines across power generation and process industries.',
  },
  {
    id: 'gas-turbines',
    name: 'Gas turbines',
    icon: 'flame',
    text: 'Specialists with OEM-level expertise in gas turbine operation, maintenance, inspection, and overhaul, covering heavy-frame, aero-derivative, and industrial gas turbines.',
    capabilities: [
      'Combustion systems',
      'Hot section inspections',
      'Turbine maintenance and overhauls',
      'Compressor instrumentation',
      'Performance optimisation',
    ],
  },
  {
    id: 'centrifugal-compressors',
    name: 'Centrifugal compressors',
    icon: 'gauge',
    text: 'Experienced compressor specialists supporting critical process applications in refineries, petrochemical plants, and gas processing facilities.',
    capabilities: [
      'Impeller inspection',
      'Dry gas seal systems',
      'Compressor overhauls',
      'Lube oil systems',
      'Compressor maintenance and troubleshooting',
    ],
  },
  {
    id: 'pumps',
    name: 'Pumps & auxiliary systems',
    icon: 'droplet',
    text: 'Technical professionals experienced in industrial pump maintenance and associated auxiliary equipment across demanding process environments.',
    capabilities: [
      'Centrifugal pumps',
      'Pump installation and alignment',
      'Hydraulic systems',
      'Preventive and corrective maintenance',
      'Troubleshooting and performance monitoring',
    ],
  },
  {
    id: 'mechanical-seals',
    name: 'Mechanical seals',
    icon: 'seal',
    text: 'Specialists supporting mechanical seal installation, inspection, maintenance, and troubleshooting for critical rotating machinery.',
  },
];

export const DISCIPLINES: Discipline[] = [
  {
    title: 'Turbine specialists',
    text: 'Engineers who understand gas and steam turbine operation, combustion and rotor behaviour — from installation and commissioning through to major overhauls.',
    image: { src: `${IMG}sections/discipline-turbine.webp`, alt: 'Technician working on a gas turbine module' },
    roles: [
      'Gas Turbine Engineers',
      'Steam Turbine Engineers',
      'Combustion Specialists',
      'Rotor Dynamics Specialists',
      'Turbine Installation & Commissioning Engineers',
    ],
  },
  {
    title: 'Compressor specialists',
    text: 'Specialists for centrifugal compressors in critical process service, covering overhauls, dry gas seals and performance.',
    image: { src: `${IMG}sections/discipline-compressor.webp`, alt: 'Packaged compressor unit installed in an industrial hall' },
    roles: [
      'Centrifugal Compressor Engineers',
      'Compressor Overhaul Technicians',
      'Dry Gas Seal Specialists',
      'Compressor Performance Specialists',
    ],
  },
  {
    title: 'Pump & mechanical specialists',
    text: 'Technicians and experts for industrial pumps, mechanical seals, hydraulic systems and wider rotating equipment.',
    image: { src: `${IMG}sections/discipline-pump.webp`, alt: 'Technician servicing the casing of a centrifugal pump' },
    roles: ['Pump Technicians', 'Mechanical Seal Experts', 'Hydraulic Systems Specialists', 'Rotating Equipment Technicians'],
  },
];

export const REASONS: Reason[] = [
  {
    title: 'Global talent network',
    icon: 'globe',
    text: 'Access to a specialist network of rotating equipment professionals across major energy-producing regions, supporting international project requirements.',
  },
  {
    title: 'Rapid mobilisation',
    icon: 'zap',
    text: 'Responsive manpower coordination and mobilisation support, helping clients secure the right technical personnel within demanding project timelines.',
  },
  {
    title: 'Compliance & certification',
    icon: 'award',
    text: 'Verification of relevant technical qualifications, OEM certifications, industry experience, and site-specific HSE requirements before deployment.',
  },
  {
    title: 'Long-term partnerships',
    icon: 'handshake',
    text: 'We believe in building lasting relationships with clients and engineering professionals through reliability, transparency, and a clear understanding of operational requirements.',
  },
  {
    title: 'Technical specialisation',
    icon: 'target',
    text: 'Our focus on rotating equipment enables us to understand the specific technical demands of turbine, compressor, pump, and mechanical seal assignments.',
  },
];

export const SERVICE_STEPS: ServiceStep[] = [
  {
    title: 'Requirement understanding',
    text: 'We identify equipment specifications, project scope, technical requirements, location, duration, and mobilisation timelines.',
  },
  {
    title: 'Specialist identification',
    text: 'We source and shortlist professionals whose experience and technical background align with the assignment.',
  },
  {
    title: 'Technical & compliance verification',
    text: 'We review relevant qualifications, certifications, experience, and site-specific compliance requirements.',
  },
  {
    title: 'Mobilisation & deployment',
    text: 'We coordinate the mobilisation process to support timely deployment in accordance with client and project requirements.',
  },
  {
    title: 'Long-term support',
    text: 'We aim to develop lasting working relationships through responsive communication and dependable manpower support.',
  },
];

/** PDF §7 — "Our Manpower Solutions Cover". */
export const MANPOWER_SOLUTIONS = [
  'Gas and steam turbine specialists',
  'Centrifugal compressor engineers',
  'Pump technicians',
  'Mechanical seal experts',
  'Installation and commissioning professionals',
  'Maintenance and overhaul specialists',
];

/** PDF §8 — "We Welcome Professionals Specialising In". */
export const ENGINEER_SPECIALISATIONS = [
  'Gas turbines',
  'Steam turbines',
  'Centrifugal compressors',
  'Industrial pumps',
  'Mechanical seals',
  'Rotating equipment maintenance',
  'Installation and commissioning',
  'Overhaul and inspection',
];

/** Options for the candidate application form (PDF §2, §4, §8). */
export const APPLICATION_SPECIALIZATIONS = [
  'Gas Turbine',
  'Steam Turbine',
  'Centrifugal Compressor',
  'Pump',
  'Mechanical Seal',
  'Rotating Equipment Maintenance',
  'Installation & Commissioning',
  'Overhaul & Inspection',
  'Other',
];

export const APPLICATION_INDUSTRIES = ['Power Generation', 'Petrochemical Plants', 'Oil & Gas Refineries', 'Open to any industry'];

export const APPLICATION_AVAILABILITY = ['Immediate', 'Within 2 weeks', 'Within 1 month', 'Within 3 months', 'Other (see message)'];

/** Same-origin serverless endpoint (functions/api/applications.ts). */
export const APPLICATION_ENDPOINT = '/api/applications';
