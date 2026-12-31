import { Component, OnInit, inject } from '@angular/core';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { INDUSTRIES } from '../../core/data/site-content';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-industries-page',
  standalone: true,
  imports: [PageHero, CtaBanner, RevealDirective],
  template: `
    <app-page-hero
      eyebrow="Industries"
      title="Digital solutions for sectors that need reliable software."
      text="Healthcare, fintech and retail software development for startups, SMEs and established businesses that need reliable systems."
    />
    <section class="section">
      <div class="container grid-2">
        @for (item of industries; track item.slug) {
          <article class="card" [id]="item.slug" appReveal>
            <h2>{{ item.title }}</h2>
            <p>{{ item.summary }}</p>
            <ul>
              @for (point of item.points; track point) {
                <li>{{ point }}</li>
              }
            </ul>
          </article>
        }
      </div>
    </section>
    <app-cta-banner />
  `,
  styles: `
    h2 { font-size: 1.45rem; }
    p, li { color: var(--ink-soft); }
    ul { margin: 16px 0 0; padding-left: 18px; }
  `,
})
export class IndustriesPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly industries = INDUSTRIES;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.industries);
  }
}
