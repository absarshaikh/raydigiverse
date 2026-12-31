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
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
