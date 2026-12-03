import { Routes } from '@angular/router';

/** Four lazily loaded pages; any other URL falls back to Home. */
export const routes: Routes = [
  {
    path: '',
    title: 'Turbineer Industrial Services | Precision Manpower for Critical Rotating Equipment',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'about',
    title: 'About | Turbineer Industrial Services',
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  {
    path: 'industries',
    title: 'Industries | Turbineer Industrial Services',
    loadComponent: () => import('./features/industries/industries').then((m) => m.Industries),
  },
  {
    path: 'contact',
    title: 'Contact | Turbineer Industrial Services',
    loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
  },
  { path: '**', redirectTo: '' },
];
