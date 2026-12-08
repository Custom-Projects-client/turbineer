import { Routes } from '@angular/router';

/**
 * Six lazily loaded pages; any other URL falls back to Home.
 * `data.description` feeds the meta description (see core/services/seo.ts).
 */
export const routes: Routes = [
  {
    path: '',
    title: 'Turbineer Industrial Services | Specialist Manpower for Critical Rotating Equipment',
    data: {
      description:
        'Turbineer Industrial Services provides specialist manpower for turbines, compressors, pumps and mechanical seals across power generation, oil & gas and petrochemical environments.',
    },
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'about',
    title: 'About Us | Turbineer Industrial Services',
    data: {
      description:
        'Turbineer Industrial Services Private Limited — specialist technical manpower for critical rotating equipment in power generation, oil & gas and petrochemical industries.',
    },
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  {
    path: 'services',
    title: 'Services | Turbine, Compressor, Pump & Mechanical Seal Specialists | Turbineer',
    data: {
      description:
        'Specialist manpower for four rotating-equipment categories: turbine specialists, compressor specialists, pump technicians and mechanical seal experts.',
    },
    loadComponent: () => import('./features/services/services').then((m) => m.Services),
  },
  {
    path: 'industries',
    title: 'Industries | Power Generation, Oil & Gas, Petrochemical | Turbineer',
    data: {
      description:
        'Rotating-equipment manpower for power generation, oil & gas and petrochemical environments: relevant equipment, specialist roles and skills.',
    },
    loadComponent: () => import('./features/industries/industries').then((m) => m.Industries),
  },
  {
    path: 'careers',
    title: 'Careers | Submit Your CV | Turbineer Industrial Services',
    data: {
      description:
        'Engineers and technical professionals in turbines, compressors, pumps and mechanical seals: submit your CV to join the Turbineer technical network.',
    },
    loadComponent: () => import('./features/careers/careers').then((m) => m.Careers),
  },
  {
    path: 'contact',
    title: 'Contact Us | Request Manpower | Turbineer Industrial Services',
    data: {
      description:
        'Request specialist manpower or contact Turbineer Industrial Services: +91 95666 08816, turbineer_001@outlook.com, Uthamapalayam, Tamil Nadu, India.',
    },
    loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
  },
  { path: '**', redirectTo: '' },
];
