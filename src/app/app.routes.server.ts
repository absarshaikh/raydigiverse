import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'services/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return [
        { slug: 'custom-software-development' },
        { slug: 'web-application-development' },
        { slug: 'saas-product-development' },
        { slug: 'website-ecommerce' },
        { slug: 'hybrid-mobile-applications' },
        { slug: 'ai-business-automation' },
      ];
    },
  },
  {
    path: 'mumbai/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return [
        { slug: 'application' },
        { slug: 'website' },
        { slug: 'website-maintenance' },
        { slug: 'campaign-pages' },
        { slug: 'about-us-pages' },
        { slug: 'static-content' },
      ];
    },
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
