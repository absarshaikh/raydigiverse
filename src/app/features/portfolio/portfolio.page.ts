import { Component, OnInit, inject } from '@angular/core';
import { PAGE_SEO } from '../../core/data/seo-pages';
import {
  ADDITIONAL_APPLICATIONS,
  ADDITIONAL_EXPERIENCE,
  EXPERIENCE_WORK,
  OWNED_WORK,
} from '../../core/data/site-content';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-portfolio-page',
  standalone: true,
  imports: [PageHero, SectionHeading, CtaBanner, RevealDirective],
  templateUrl: './portfolio.page.html',
  styleUrl: './portfolio.page.scss',
})
export class PortfolioPage implements OnInit {
  private readonly seo = inject(SeoService);
  readonly owned = OWNED_WORK;
  readonly experience = EXPERIENCE_WORK;
  readonly organisations = ADDITIONAL_EXPERIENCE;
  readonly applications = ADDITIONAL_APPLICATIONS;

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.work);
  }
}
