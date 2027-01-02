import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NEW_YEAR_OFFER } from '../../core/data/offer';
import { PRIMARY_CTA, SECONDARY_CTA, SITE, whatsappHref } from '../../core/data/site-config';
import {
  CAPABILITIES,
  EXPERIENCE_WORK,
  HOME_TECH,
  INDUSTRIES,
  OWNED_WORK,
  PROCESS,
  SERVICES,
} from '../../core/data/site-content';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SeoService } from '../../core/services/seo.service';
import { CtaBanner } from '../../shared/components/cta-banner/cta-banner';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { MUMBAI_PAGES } from '../../core/data/mumbai-pages';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { RidgeRide } from '../demo/ridge-ride';
import { AdminPreview } from './admin-preview';
import { ShopPreview } from './shop-preview';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, SectionHeading, CtaBanner, RevealDirective, ShopPreview, AdminPreview, RidgeRide],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly analytics = inject(AnalyticsService);

  readonly site = SITE;
  readonly primary = PRIMARY_CTA;
  readonly secondary = SECONDARY_CTA;
  readonly capabilities = CAPABILITIES;
  readonly services = SERVICES;
  readonly mumbaiPages = MUMBAI_PAGES;
  readonly owned = OWNED_WORK;
  readonly experience = EXPERIENCE_WORK;
  readonly industries = INDUSTRIES;
  readonly tech = HOME_TECH;
  readonly process = PROCESS;
  readonly offer = NEW_YEAR_OFFER;
  readonly offerWhatsapp = whatsappHref(NEW_YEAR_OFFER.whatsappMessage);

  claimOffer(source: string): void {
    this.analytics.track('offer_cta', { offer: NEW_YEAR_OFFER.id, source });
  }

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.home);
    this.analytics.track('page_view', { page: 'home' });
  }
}
