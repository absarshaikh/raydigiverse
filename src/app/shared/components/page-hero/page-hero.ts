import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-hero',
  standalone: true,
  template: `
    <section class="hero">
      <div class="container">
        @if (eyebrow()) {
          <p class="eyebrow">{{ eyebrow() }}</p>
        }
        <h1>{{ title() }}</h1>
        @if (text()) {
          <p class="lead">{{ text() }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    .hero {
      padding: 72px 0 28px;
      background:
        radial-gradient(circle at top right, rgba(37, 99, 235, 0.08), transparent 32%),
        var(--bg);
    }
    h1 {
      font-size: clamp(2.2rem, 5vw, 4rem);
      max-width: 820px;
    }
  `,
})
export class PageHero {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly text = input('');
}
