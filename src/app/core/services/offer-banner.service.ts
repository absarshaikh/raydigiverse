import { Injectable, afterNextRender, signal } from '@angular/core';
import { NEW_YEAR_OFFER } from '../data/offer';

@Injectable({ providedIn: 'root' })
export class OfferBannerService {
  readonly visible = signal(true);

  constructor() {
    afterNextRender(() => {
      if (typeof sessionStorage === 'undefined') {
        return;
      }
      this.visible.set(sessionStorage.getItem(NEW_YEAR_OFFER.storageKey) !== 'dismissed');
    });
  }

  dismiss(): void {
    this.visible.set(false);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(NEW_YEAR_OFFER.storageKey, 'dismissed');
    }
  }
}
