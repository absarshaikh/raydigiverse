import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { SERVICES } from '../../core/data/site-content';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [RouterLink, PageHero, CtaBanner, RevealDirective],
  template: `
    <app-page-hero
      eyebrow="Services"
      title="Custom software and digital products, delivered with care."
      text="Software development services for startups and SMEs: custom software, custom web applications and professional websites, built to launch and stay maintainable."
    />
    <section class="section">
      <div class="container grid-2">
        @for (item of services; track item.slug) {
          <a class="card" [routerLink]="['/services', item.slug]" appReveal>
            <h2>{{ item.title }}</h2>
            <p>{{ item.summary }}</p>
            <span>View service</span>
          </a>
        }
      </div>
    </section>
    <section class="section section--muted">
      <div class="container">
        <h2>Mumbai services</h2>
        <p>
          Looking for application development, a website, website maintenance, campaign pages, a simple about us page or static content in Mumbai?
          <a routerLink="/mumbai">See the Mumbai service pages</a>.
        </p>
      </div>
    </section>
    <app-cta-banner />
  `,
  styles: `
    h2 { font-size: 1.45rem; }
    p { color: var(--ink-soft); }
    span { color: var(--accent); font-weight: 600; }
  `,
})
export class ServicesPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly services = SERVICES;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.services);
  }
}
