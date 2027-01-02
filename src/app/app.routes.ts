import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'about',
        loadComponent: () => import('./features/about/about.page').then((m) => m.AboutPage),
      },
      {
        path: 'services',
        loadComponent: () =>
          import('./features/services/services.page').then((m) => m.ServicesPage),
      },
      {
        path: 'services/:slug',
        loadComponent: () =>
          import('./features/services/service-detail.page').then((m) => m.ServiceDetailPage),
      },
      {
        path: 'industries',
        loadComponent: () =>
          import('./features/industries/industries.page').then((m) => m.IndustriesPage),
      },
      {
        path: 'work',
        loadComponent: () =>
          import('./features/portfolio/portfolio.page').then((m) => m.PortfolioPage),
      },
      {
        path: 'technologies',
        loadComponent: () =>
          import('./features/technologies/technologies.page').then((m) => m.TechnologiesPage),
      },
      {
        path: 'mumbai',
        loadComponent: () => import('./features/mumbai/mumbai.page').then((m) => m.MumbaiPage),
      },
      {
        path: 'mumbai/:slug',
        loadComponent: () =>
          import('./features/mumbai/mumbai-detail.page').then((m) => m.MumbaiDetailPage),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./features/contact/contact.page').then((m) => m.ContactPage),
      },
      {
        path: 'demo',
        loadComponent: () => import('./features/demo/demo.page').then((m) => m.DemoPage),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
      },
    ],
  },
];
