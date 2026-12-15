import { Equipment, HeroSlide, Office, Reason, Service, ServiceStep, Stat } from '../models/content.models';

/**
 * Website copy. Sources:
 *  - TURBINEER company profile (TURBINEER website.PDF) — facts, equipment, roles, process.
 *  - Turbineer_Final Correction.pdf — structure, positioning and the expanded page copy.
 * Nothing here should go beyond what those documents state.
 */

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

/** Announcement ticker above the navigation — each line restates existing site content. */
export const ANNOUNCEMENTS: string[] = [
  'Global Rotating Equipment Specialists',
  'Precision manpower for turbines, compressors, pumps and mechanical seals',
  'Power generation · Oil & gas · Petrochemical',
  'Manpower for projects, shutdowns, turnarounds and maintenance programmes',
  'Installation, commissioning, maintenance, inspection and overhaul specialists',
  'Engineers and technicians — submit your CV to join our technical network',
];

/** WhatsApp chat link for the head-office number (listed on the site as "Phone / WhatsApp"). */
export const WHATSAPP_URL = `https://wa.me/${HEAD_OFFICE.phone.replace(/\D/g, '')}`;

const IMG = 'assets/images/';

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: 'Global Rotating Equipment Specialists',
    title: 'Specialist Manpower for Critical Rotating Equipment',
    text: 'Turbineer focuses on manpower requirements involving turbines, compressors, pumps and mechanical seals for customers operating in power generation, oil and gas, and petrochemical environments.',
    image: {
      src: `${IMG}hero/home-1.webp`,
      mobileSrc: `${IMG}hero/home-1-mobile.webp`,
      alt: 'Illustration of a gas turbine compressor face with its blade ring',
    },
    cta: { label: 'Request Manpower', route: '/contact', fragment: 'manpower-enquiry' },
    secondaryCta: { label: 'Explore Specialist Services', route: '/services' },
  },
  {
    eyebrow: 'Specialist services',
    title: 'Turbines, compressors, pumps and mechanical seals.',
    text: 'Four rotating-equipment categories: turbine specialists, compressor specialists, pump technicians and mechanical seal experts.',
    image: {
      src: `${IMG}hero/home-2.webp`,
      mobileSrc: `${IMG}hero/home-2-mobile.webp`,
      alt: 'Illustration of a centrifugal impeller inside its volute casing',
    },
    cta: { label: 'Explore Specialist Services', route: '/services' },
  },
  {
    eyebrow: 'Industries we serve',
    title: 'Power generation, oil & gas and petrochemical.',
    text: 'Specialist manpower for critical rotating equipment in the industries where reliability matters most.',
    image: {
      src: `${IMG}hero/home-3.webp`,
      mobileSrc: `${IMG}hero/home-3-mobile.webp`,
      alt: 'Illustration of a refinery skyline with a gas flare at dusk',
    },
    cta: { label: 'Explore Industries', route: '/industries' },
  },
  {
    eyebrow: 'Careers',
    title: 'Join our global engineering network.',
    text: 'Engineers and technical professionals in rotating equipment: share your qualifications, equipment experience and preferred role.',
    image: {
      src: `${IMG}hero/home-4.webp`,
      mobileSrc: `${IMG}hero/home-4-mobile.webp`,
      alt: 'Illustration of a team of engineers in hard hats at an industrial plant',
    },
    cta: { label: 'Submit Your CV', route: '/careers', fragment: 'apply' },
  },
];

/** Rotating-equipment categories from the company profile (§2). */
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

/** The four specialist service categories (Correction PDF §3; detail from the company profile §2–§3). */
export const SERVICES: Service[] = [
  {
    id: 'turbine-specialists',
    key: 'turbine',
    title: 'Turbine Specialists',
    icon: 'fan',
    summary:
      'Discuss manpower requirements for turbine-related equipment and work scopes. Share the turbine type, required role, skills and site details so the requirement can be assessed accurately.',
    description: [
      'Gas turbine specialists with OEM-level expertise in gas turbine operation, maintenance, inspection, and overhaul, covering heavy-frame, aero-derivative, and industrial gas turbines.',
      'Steam turbine specialists for installation, commissioning, maintenance, and overhaul of industrial and utility-scale steam turbines across power generation and process industries.',
    ],
    image: { src: `${IMG}services/turbine-rotor.webp`, alt: 'Illustration of a turbine rotor with its blade stages' },
    specialisms: ['Gas turbine specialists', 'Steam turbine specialists', 'Turbine-related technical manpower'],
    capabilities: [
      'Combustion systems',
      'Hot section inspections',
      'Turbine maintenance and overhauls',
      'Compressor instrumentation',
      'Performance optimisation',
    ],
    roles: [
      'Gas Turbine Engineers',
      'Steam Turbine Engineers',
      'Combustion Specialists',
      'Rotor Dynamics Specialists',
      'Turbine Installation & Commissioning Engineers',
    ],
    equipment: ['Heavy-frame gas turbines', 'Aero-derivative gas turbines', 'Industrial gas turbines', 'Industrial and utility-scale steam turbines'],
  },
  {
    id: 'compressor-specialists',
    key: 'compressor',
    title: 'Compressor Specialists',
    icon: 'gauge',
    summary:
      'Describe the compressor equipment, operating environment and specialist roles required. Relevant experience and available scope are confirmed before an enquiry is accepted.',
    description: [
      'Experienced centrifugal compressor specialists supporting critical process applications in refineries, petrochemical plants, and gas processing facilities.',
    ],
    image: { src: `${IMG}sections/discipline-compressor.webp`, alt: 'Illustration of a centrifugal compressor impeller in its volute casing' },
    specialisms: ['Centrifugal compressor specialists', 'Compressor-related technical manpower', 'Dry gas seal and lube oil system experience'],
    capabilities: [
      'Impeller inspection',
      'Dry gas seal systems',
      'Compressor overhauls',
      'Lube oil systems',
      'Compressor maintenance and troubleshooting',
    ],
    roles: ['Centrifugal Compressor Engineers', 'Compressor Overhaul Technicians', 'Dry Gas Seal Specialists', 'Compressor Performance Specialists'],
    equipment: ['Centrifugal compressors', 'Refinery compressors', 'Cracked gas compressors', 'Dry gas seal and lube oil systems'],
  },
  {
    id: 'pump-technicians',
    key: 'pump',
    title: 'Pump Technicians',
    icon: 'droplet',
    summary:
      'Outline the pump type, application, site conditions and technician skills required. Provide headcount and deployment timing for a clear requirement review.',
    description: [
      'Technical professionals experienced in industrial pump maintenance and associated auxiliary equipment across demanding process environments.',
    ],
    image: { src: `${IMG}sections/discipline-pump.webp`, alt: 'Illustration of a motor-driven centrifugal pump set' },
    specialisms: ['Industrial pump specialists', 'Pump-related technical manpower', 'Auxiliary and hydraulic system experience'],
    capabilities: [
      'Centrifugal pumps',
      'Pump installation and alignment',
      'Hydraulic systems',
      'Preventive and corrective maintenance',
      'Troubleshooting and performance monitoring',
    ],
    roles: ['Pump Technicians', 'Hydraulic Systems Specialists', 'Rotating Equipment Technicians'],
    equipment: ['Centrifugal pumps', 'Process pumps', 'Crude charge pumps', 'Pump auxiliary and hydraulic systems'],
  },
  {
    id: 'mechanical-seal-experts',
    key: 'seal',
    title: 'Mechanical Seal Experts',
    icon: 'seal',
    summary:
      'Specify the seal arrangement, equipment context and support role required. The seal-related scope and personnel experience are confirmed before the requirement is accepted.',
    description: [
      'Specialists supporting mechanical seal installation, inspection, maintenance, and troubleshooting for critical rotating machinery.',
    ],
    image: { src: `${IMG}industries/manpower-seal.webp`, alt: 'Illustration of mechanical seal rings on a shaft' },
    specialisms: ['Mechanical seal specialists', 'Seal-related technical manpower', 'Experience across critical rotating machinery'],
    capabilities: ['Mechanical seal installation', 'Seal inspection', 'Seal maintenance', 'Seal troubleshooting'],
    roles: ['Mechanical Seal Experts', 'Rotating Equipment Technicians'],
    equipment: ['Mechanical seals on pumps', 'Mechanical seal systems', 'Critical rotating machinery'],
  },
];

/** Every specialist role named in the company profile (§3). */
export const SPECIALIST_ROLES: string[] = [
  'Gas Turbine Engineers',
  'Steam Turbine Engineers',
  'Combustion Specialists',
  'Rotor Dynamics Specialists',
  'Turbine Installation & Commissioning Engineers',
  'Centrifugal Compressor Engineers',
  'Compressor Overhaul Technicians',
  'Dry Gas Seal Specialists',
  'Compressor Performance Specialists',
  'Pump Technicians',
  'Mechanical Seal Experts',
  'Hydraulic Systems Specialists',
  'Rotating Equipment Technicians',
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

/** How a manpower requirement is handled (company profile §6 "Our Service Approach"). */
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

/** What to include in a manpower enquiry (Correction PDF §2 and §6). */
export const ENQUIRY_CHECKLIST = [
  'The equipment the work involves',
  'The specialist roles and skills you need',
  'How many people are required',
  'Where the work will take place',
  'When support is expected to begin',
];

/** Engagement scope statement (Correction PDF §3, §5). */
export const SCOPE_NOTE =
  'Turbineer provides specialist manpower. For each requirement, the team confirms the availability and suitability of the requested personnel and states clearly whether the engagement covers manpower supply only or any separately agreed supervision or execution scope.';

/** Company profile §8 — "We Welcome Professionals Specialising In". */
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

/** Factual counts of items listed in the company profile. */
export const COMPANY_STATS: Stat[] = [
  { value: SERVICES.length, label: 'Specialist service categories', icon: 'layers' },
  { value: 3, label: 'Industries supported', icon: 'factory' },
  { value: SPECIALIST_ROLES.length, label: 'Specialist roles', icon: 'users' },
  { value: SERVICE_STEPS.length, label: 'Step requirement process', icon: 'clipboard' },
];

// ------------------------------------------------------------------ Form options

export const INDUSTRY_OPTIONS = ['Power Generation', 'Oil & Gas', 'Petrochemical', 'Other'];

/** Equipment type options; `key` matches Service.key so service links can pre-select it. */
export const EQUIPMENT_OPTIONS: { key: string; label: string }[] = [
  { key: 'turbine', label: 'Turbine (gas / steam)' },
  { key: 'compressor', label: 'Centrifugal compressor' },
  { key: 'pump', label: 'Pump' },
  { key: 'seal', label: 'Mechanical seal' },
  { key: 'multiple', label: 'Multiple / other equipment' },
];

export const PREFERRED_ROLE_OPTIONS = [...SPECIALIST_ROLES, 'Other (see message)'];
