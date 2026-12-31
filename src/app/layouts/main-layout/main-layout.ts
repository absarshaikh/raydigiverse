import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnquiryFab } from '../enquiry-fab/enquiry-fab';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { OfferBar } from '../offer-bar/offer-bar';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, Header, Footer, OfferBar, EnquiryFab],
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <app-offer-bar />
    <app-header />
    <main id="main" class="page-enter">
      <router-outlet />
    </main>
    <app-footer />
    <app-enquiry-fab />
  `,
  styles: `
    :host {
      display: block;
    }
    .skip {
      position: absolute;
      left: 12px;
      top: -40px;
      background: var(--ink);
      color: white;
      padding: 8px 12px;
      z-index: 50;
    }
    .skip:focus {
      top: 12px;
    }
    main {
      min-height: calc(100vh - var(--header));
    }
  `,
})
export class MainLayout {}
