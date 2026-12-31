import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  track(event: string, detail?: Record<string, string>): void {
    if (typeof window === 'undefined') {
      return;
    }

    const payload = { event, ...detail, ts: Date.now() };
    window.dispatchEvent(new CustomEvent('rd-analytics', { detail: payload }));

    const w = window as Window & { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer ?? [];
    w.dataLayer.push(payload);
  }
}
