import { Component, OnInit, inject } from '@angular/core';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { TECH_GROUPS } from '../../core/data/site-content';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-technologies-page',
  standalone: true,
  imports: [PageHero, CtaBanner, RevealDirective],
  template: `
    <app-page-hero
      eyebrow="Technologies"
      title="A focused stack we can confidently deliver."
      text="Angular web development with SSR and prerender for SEO-friendly sites, plus the backend and cloud tools we use to operate them."
    />
    <section class="section">
      <div class="container grid-2">
        @for (group of groups; track group.title) {
          <article class="card" appReveal>
            <h2>{{ group.title }}</h2>
            <div class="chips">
              @for (item of group.items; track item) {
                <span class="chip">{{ item }}</span>
              }
            </div>
          </article>
        }
      </div>
    </section>
    <app-cta-banner />
  `,
  styles: `
    h2 { font-size: 1.4rem; }
    .chips { display: flex; flex-wrap: wrap; gap: 10px; }
  `,
})
export class TechnologiesPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly groups = TECH_GROUPS;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.technologies);
  }
}
