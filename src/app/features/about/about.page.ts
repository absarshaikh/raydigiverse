import { Component, OnInit, inject } from '@angular/core';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { VALUES } from '../../core/data/site-content';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [PageHero, SectionHeading, CtaBanner, RevealDirective],
  templateUrl: './about.page.html',
  styleUrl: './about.page.scss',
})
export class AboutPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly values = VALUES;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.about);
  }
}
