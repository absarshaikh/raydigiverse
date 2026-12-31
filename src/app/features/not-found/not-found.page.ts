import { Component, OnInit, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { SeoService } from '../../core/services/seo.service';
import { PageHero } from '../../shared/components/page-hero/page-hero';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, PageHero],
  template: `
    <app-page-hero
      eyebrow="404"
      title="This page could not be found."
      text="The link may be outdated. Return home or start a conversation about your project."
    />
    <section class="section">
      <div class="container actions">
        <a class="btn btn--primary" routerLink="/">Back to home</a>
        <a class="btn btn--ghost" routerLink="/contact">Contact us</a>
      </div>
    </section>
  `,
  styles: `
    .actions { display: flex; gap: 12px; flex-wrap: wrap; }
  `,
})
export class NotFoundPage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  ngOnInit(): void {
    if (this.responseInit) {
      this.responseInit.status = 404;
    }
    this.seo.apply(PAGE_SEO.notFound);
  }
}
