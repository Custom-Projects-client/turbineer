import { Industry } from '../models/content.models';

const IMG = 'assets/images/industries/';

/**
 * Power Generation · Oil & Gas · Petrochemical (Turbineer_Final Correction.pdf §4).
 * Detail from the company profile §4 "Industries We Serve", cross-referenced with §2 (equipment) and §3 (roles).
 */
export const INDUSTRIES: Industry[] = [
  {
    id: 'power-generation',
    name: 'Power Generation',
    short: 'Power',
    focus: 'Turbines, Generators & Auxiliary Systems',
    summary:
      'From combined-cycle gas turbine plants to steam-driven generation facilities, specialist manpower to support reliable power generation operations.',
    body: [
      'From combined-cycle gas turbine plants to steam-driven generation facilities, we provide specialist manpower to support reliable power generation operations.',
      'Our engineers understand the critical requirements of baseload and peaking power plants, where equipment reliability and operational efficiency are essential.',
    ],
    image: { src: `${IMG}power-generation-wind.webp`, alt: 'Wind turbines at a power generation site, seen from above' },
    keyEquipment: 'Gas & steam turbines',
    supportType: 'Overhauls & shutdowns',
    supportAreas: [
      'Gas and steam turbines',
      'Generator auxiliaries',
      'Turbine maintenance and overhauls',
      'Commissioning and shutdown support',
    ],
    equipment: ['Heavy-frame, aero-derivative and industrial gas turbines', 'Utility-scale steam turbines', 'Generators and auxiliary systems'],
    capabilities: ['Combustion systems', 'Hot section inspections', 'Turbine maintenance and overhauls', 'Performance optimisation'],
    specialists: ['Gas Turbine Engineers', 'Steam Turbine Engineers', 'Combustion Specialists', 'Turbine Installation & Commissioning Engineers'],
  },
  {
    id: 'oil-gas',
    name: 'Oil & Gas',
    short: 'Oil & gas',
    focus: 'Refinery Rotating Machinery',
    summary:
      'Refinery operations depend on the continuous performance of critical rotating equipment — from crude charge pumps to cracked gas compressors.',
    body: [
      'Refinery operations depend on the continuous performance of critical rotating equipment.',
      'Our technicians and engineers support the full spectrum of refinery rotating machinery, from crude charge pumps to cracked gas compressors, with a strong focus on technical competency and HSE compliance.',
    ],
    image: { src: `${IMG}oil-gas-refineries.webp`, alt: 'Refinery process columns at an oil and gas facility under an evening sky' },
    keyEquipment: 'Refinery machinery',
    supportType: 'HSE-compliant teams',
    supportAreas: [
      'Refinery compressors',
      'Process and centrifugal pumps',
      'Mechanical seal systems',
      'Rotating equipment maintenance',
      'Turnaround and shutdown projects',
    ],
    equipment: ['Crude charge pumps', 'Cracked gas compressors', 'Process and centrifugal pumps', 'Mechanical seal systems'],
    capabilities: [
      'Compressor maintenance and troubleshooting',
      'Preventive and corrective maintenance',
      'Troubleshooting and performance monitoring',
      'Mechanical seal inspection and maintenance',
    ],
    specialists: ['Compressor Overhaul Technicians', 'Rotating Equipment Technicians', 'Hydraulic Systems Specialists', 'Mechanical Seal Experts'],
  },
  {
    id: 'petrochemical',
    name: 'Petrochemical',
    short: 'Petrochemical',
    focus: 'Compressors, Pumps & Process Equipment',
    summary:
      'Petrochemical operations demand exceptional reliability from critical rotating machinery: compressor, pump and mechanical seal specialists.',
    body: [
      'Petrochemical operations demand exceptional reliability from critical rotating machinery.',
      'We provide compressor, pump, and mechanical seal specialists with relevant process experience and the ability to work within demanding industrial and hazardous-area environments.',
    ],
    image: { src: `${IMG}petrochemical-plants.webp`, alt: 'Industrial processing units and pipe racks at a coastal petrochemical plant' },
    keyEquipment: 'Compressors & pumps',
    supportType: 'Turnarounds',
    supportAreas: [
      'Centrifugal compressors',
      'Industrial pumps',
      'Mechanical seals',
      'Process rotating equipment',
      'Planned shutdown and turnaround support',
    ],
    equipment: ['Centrifugal compressors', 'Industrial and centrifugal pumps', 'Mechanical seals', 'Process rotating equipment'],
    capabilities: ['Impeller inspection', 'Dry gas seal systems', 'Compressor overhauls', 'Lube oil systems', 'Pump installation and alignment'],
    specialists: ['Centrifugal Compressor Engineers', 'Dry Gas Seal Specialists', 'Pump Technicians', 'Mechanical Seal Experts'],
  },
];
