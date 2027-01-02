import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NAV, PRIMARY_CTA, SITE } from '../../core/data/site-config';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  readonly nav = NAV;
  readonly cta = PRIMARY_CTA;
  readonly brand = SITE.name;
  readonly open = signal(false);
  readonly scrolled = signal(false);

  toggle(): void {
    this.open.update((value) => !value);
  }

  close(): void {
    this.open.set(false);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (typeof window === 'undefined' || this.scrollFrame) {
      return;
    }
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.scrolled.set(window.scrollY > 8);
    });
  }

  private scrollFrame = 0;
}
