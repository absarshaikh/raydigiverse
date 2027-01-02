import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { absoluteUrl, SITE } from '../data/site-config';
import { PageSeo } from '../models/site.models';

const DEFAULT_SEO: PageSeo = {
  title: `Custom Software & Websites for Startups | ${SITE.name}`,
  description:
    'Custom software development company in India for startups and SMEs. Enquiry-ready websites, web apps and MVPs on a maintainable Angular stack. Book a call.',
  path: '',
  keywords:
    'custom software development company, software development services, web application development, website development company India, custom web application development, MVP development for startups, Angular web development',
};

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  apply(page: Partial<PageSeo>): void {
    const merged: PageSeo = { ...DEFAULT_SEO, ...page };
    const canonical = absoluteUrl(merged.path);

    this.title.setTitle(merged.title);
    this.meta.updateTag({ name: 'description', content: merged.description });
    if (merged.keywords) {
      this.meta.updateTag({ name: 'keywords', content: merged.keywords });
    }
    this.meta.updateTag({ name: 'robots', content: merged.robots ?? 'index, follow' });
    this.meta.updateTag({ name: 'geo.region', content: 'IN' });
    this.meta.updateTag({ name: 'geo.placename', content: SITE.location });

    this.meta.updateTag({ property: 'og:title', content: merged.title });
    this.meta.updateTag({ property: 'og:description', content: merged.description });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: SITE.locale });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.name });
    this.meta.updateTag({ property: 'og:image', content: absoluteUrl('og-image.png') });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ property: 'og:image:type', content: 'image/png' });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: merged.title });
    this.meta.updateTag({ name: 'twitter:description', content: merged.description });
    this.meta.updateTag({ name: 'twitter:image', content: absoluteUrl('og-image.png') });

    this.setCanonical(canonical);
    this.setJsonLd(merged);
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(page: PageSeo): void {
    const id = 'rd-jsonld';
    let script = this.document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Organization', 'ProfessionalService'],
          '@id': `${SITE.url}#organization`,
          name: SITE.name,
          url: SITE.url,
          description: DEFAULT_SEO.description,
          areaServed: ['IN', 'Mumbai'],
          slogan: SITE.tagline,
          telephone: SITE.phoneDisplay,
          ...(SITE.email ? { email: SITE.email } : {}),
          ...(SITE.linkedinUrl ? { sameAs: [SITE.linkedinUrl] } : {}),
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Mira Road East',
            addressRegion: 'Maharashtra',
            addressCountry: 'IN',
          },
          knowsAbout: [
            'Custom software development',
            'Web application development',
            'Website development',
            'MVP development for startups',
            'Angular web development',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE.url}#website`,
          url: SITE.url,
          name: SITE.name,
          publisher: { '@id': `${SITE.url}#organization` },
        },
        {
          '@type': 'WebPage',
          '@id': `${absoluteUrl(page.path)}#webpage`,
          url: absoluteUrl(page.path),
          name: page.title,
          description: page.description,
          isPartOf: { '@id': `${SITE.url}#website` },
        },
      ],
    };

    script.textContent = JSON.stringify(data);
  }
}
