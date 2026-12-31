import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { SeoService } from '../../core/services/seo.service';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { RidgeRide } from './ridge-ride';

@Component({
  selector: 'app-demo-page',
  standalone: true,
  imports: [RouterLink, PageHero, RidgeRide],
  templateUrl: './demo.page.html',
  styleUrl: './demo.page.scss',
})
export class DemoPage implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.demo);
  }
}
