import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SITE } from '../data/site-config';

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private started = false;
  private loaded = false;
  private measurementId = '';

  start(): void {
    const measurementId = SITE.googleAnalyticsId.trim();
    if (this.started || !measurementId || !isPlatformBrowser(this.platformId)) {
      return;
    }

    this.started = true;
    this.measurementId = measurementId;
    const boot = () => this.loadGtag(measurementId);
    const onInteract = () => boot();
    window.addEventListener('pointerdown', onInteract, { once: true, passive: true });
    window.addEventListener('keydown', onInteract, { once: true });
    window.addEventListener('scroll', onInteract, { once: true, passive: true });
    window.setTimeout(boot, 12000);
    const landingPath = this.router.url || '/';
    let skipLandingNavigation = true;
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const pagePath = event.urlAfterRedirects || '/';
        if (skipLandingNavigation) {
          skipLandingNavigation = false;
          if (pagePath === landingPath) {
            return;
          }
        }
        this.gtag('config', this.measurementId, { page_path: pagePath });
      });
  }

  track(event: string, detail?: Record<string, string>): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const payload = { event, ...detail, ts: Date.now() };
    window.dispatchEvent(new CustomEvent('rd-analytics', { detail: payload }));

    const analyticsWindow = window as AnalyticsWindow;
    analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? [];
    analyticsWindow.dataLayer.push(payload);

    if (this.started && event !== 'page_view') {
      this.gtag('event', event, detail ?? {});
    }
  }

  private loadGtag(measurementId: string): void {
    if (this.loaded) {
      return;
    }
    this.loaded = true;
    const analyticsWindow = window as AnalyticsWindow;
    analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
    analyticsWindow.gtag = function gtag() {
      analyticsWindow.dataLayer?.push(arguments);
    };
    analyticsWindow.gtag('js', new Date());
    analyticsWindow.gtag('config', measurementId);

    if (this.document.querySelector(`script[data-ga-id="${measurementId}"]`)) {
      return;
    }

    const script = this.document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.dataset['gaId'] = measurementId;
    this.document.head.appendChild(script);
  }

  private gtag(...args: unknown[]): void {
    const analyticsWindow = window as AnalyticsWindow;
    analyticsWindow.gtag?.(...args);
  }
}
