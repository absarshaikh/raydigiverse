import { Component, OnInit, RESPONSE_INIT, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SITE } from '../../core/data/site-config';
import { SERVICES, serviceBySlug } from '../../core/data/site-content';
import { serviceSeo } from '../../core/data/seo-pages';
import { ServiceItem } from '../../core/models/site.models';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-service-detail-page',
  standalone: true,
  imports: [RouterLink, PageHero, CtaBanner, RevealDirective],
  templateUrl: './service-detail.page.html',
  styleUrl: './service-detail.page.scss',
})
export class ServiceDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  service?: ServiceItem;
  readonly others = SERVICES;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.service = serviceBySlug(slug);
      if (this.service) {
        const seo = serviceSeo(this.service.slug);
        this.seo.apply(
          seo ?? {
            title: `${this.service.title} | ${SITE.name}`,
            description: this.service.summary,
            path: `services/${this.service.slug}`,
          },
        );
      } else {
        if (this.responseInit) {
          this.responseInit.status = 404;
        }
        this.seo.apply({
          title: `Service not found | ${SITE.name}`,
          description:
            "The requested service page could not be found. Browse custom software, web applications and website development services for startups and SMEs in India.",
          path: '404',
          robots: 'noindex, follow',
        });
      }
    });
  }
}
