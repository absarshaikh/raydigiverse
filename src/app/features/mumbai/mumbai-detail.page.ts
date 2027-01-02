import { Component, OnInit, RESPONSE_INIT, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MUMBAI_PAGES, MumbaiPage, mumbaiPageBySlug } from '../../core/data/mumbai-pages';
import { SITE } from '../../core/data/site-config';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-mumbai-detail-page',
  standalone: true,
  imports: [RouterLink, PageHero, CtaBanner, RevealDirective],
  template: `
    @if (page) {
      <app-page-hero eyebrow="Mumbai" [title]="page.heading" [text]="page.intro" />
      @for (section of page.sections; track section.heading) {
        <section class="section" [class.section--muted]="$odd">
          <div class="container">
            <article class="card" appReveal>
              <h2>{{ section.heading }}</h2>
              <p>{{ section.text }}</p>
              <ul>
                @for (point of section.points; track point) {
                  <li>{{ point }}</li>
                }
              </ul>
            </article>
          </div>
        </section>
      }
      <section class="section">
        <div class="container">
          <h2>Related pages</h2>
          <div class="links">
            <a class="chip" routerLink="/mumbai">All Mumbai services</a>
            @for (item of page.related; track item.path) {
              <a class="chip" [routerLink]="item.path">{{ item.label }}</a>
            }
            @for (item of others; track item.slug) {
              <a class="chip" [routerLink]="['/mumbai', item.slug]">{{ item.label }}</a>
            }
            <a class="chip" routerLink="/contact">Contact</a>
          </div>
        </div>
      </section>
      <app-cta-banner [title]="'Discuss ' + page.label + ' work in Mumbai'" />
    } @else {
      <app-page-hero
        eyebrow="Mumbai"
        title="This Mumbai page could not be found."
        text="Browse the Mumbai service pages or start a conversation about your requirement."
      />
      <section class="section">
        <div class="container">
          <a class="btn btn--primary" routerLink="/mumbai">View Mumbai services</a>
        </div>
      </section>
    }
  `,
  styles: `
    h2 { font-size: 1.4rem; }
    p, li { color: var(--ink-soft); }
    ul { margin: 12px 0 0; padding-left: 18px; }
    li + li { margin-top: 8px; }
    .links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
  `,
})
export class MumbaiDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  page?: MumbaiPage;
  others: MumbaiPage[] = [];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.page = mumbaiPageBySlug(slug);
      this.others = MUMBAI_PAGES.filter((item) => item.slug !== slug);
      if (this.page) {
        this.seo.apply({
          title: this.page.title,
          description: this.page.description,
          path: `mumbai/${this.page.slug}`,
          keywords: this.page.keywords,
        });
        return;
      }
      if (this.responseInit) {
        this.responseInit.status = 404;
      }
      this.seo.apply({
        title: `Mumbai page not found | ${SITE.name}`,
        description:
          "The requested Mumbai page could not be found. Browse application, website, maintenance, campaign, about us and static content pages from Ray's Digiverse.",
        path: '404',
        robots: 'noindex, follow',
      });
    });
  }
}
