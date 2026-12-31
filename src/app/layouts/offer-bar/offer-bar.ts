import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NEW_YEAR_OFFER } from '../../core/data/offer';
import { AnalyticsService } from '../../core/services/analytics.service';
import { OfferBannerService } from '../../core/services/offer-banner.service';

@Component({
  selector: 'app-offer-bar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './offer-bar.html',
  styleUrl: './offer-bar.scss',
})
export class OfferBar {
  readonly offer = NEW_YEAR_OFFER;
  readonly banner = inject(OfferBannerService);
  private readonly analytics = inject(AnalyticsService);

  dismiss(): void {
    this.banner.dismiss();
    this.analytics.track('offer_bar_dismiss', { offer: this.offer.id });
  }

  claim(): void {
    this.analytics.track('offer_bar_cta', { offer: this.offer.id });
  }
}
