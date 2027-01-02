import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MUMBAI_PAGES } from '../../core/data/mumbai-pages';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { SITE } from '../../core/data/site-config';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-mumbai-page',
  standalone: true,
  imports: [RouterLink, PageHero, CtaBanner, RevealDirective],
  template: `
    <app-page-hero
      eyebrow="Mumbai"
      title="Websites, applications and content pages for Mumbai businesses."
      text="Ray's Digiverse works from Mira Road East and builds for teams in Mumbai: applications, websites, website maintenance, campaign pages, simple about us pages and static content."
    />
    <section class="section">
      <div class="container">
        <p class="lead">
          These pages describe the work in plain language. We do not publish client names, reviews or rankings unless a client has asked for that.
          Based in {{ site.location }}.
        </p>
        <div class="grid-2">
          @for (item of pages; track item.slug) {
            <a class="card" [routerLink]="['/mumbai', item.slug]" appReveal>
              <h2>{{ item.heading }}</h2>
              <p>{{ item.intro }}</p>
              <span>Read about {{ item.label }}</span>
            </a>
          }
        </div>
      </div>
    </section>
    <section class="section section--muted">
      <div class="container">
        <h2>Related pages</h2>
        <p>
          See the wider
          <a routerLink="/services">services list</a>,
          the
          <a routerLink="/about">about page</a>,
          or
          <a routerLink="/contact">start an enquiry</a>.
        </p>
      </div>
    </section>
    <app-cta-banner title="Need a Mumbai website or application?" />
  `,
  styles: `
    .lead { max-width: 720px; color: var(--ink-soft); }
    h2 { font-size: 1.35rem; }
    p { color: var(--ink-soft); }
    span, .section a { color: var(--accent); font-weight: 600; }
  `,
})
export class MumbaiPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly pages = MUMBAI_PAGES;
  readonly site = SITE;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.mumbai);
  }
}
