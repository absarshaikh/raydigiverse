import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cta-banner',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="cta">
      <div class="container cta__inner">
        <div>
          <p class="eyebrow">Start a conversation</p>
          <h2>{{ title() }}</h2>
          <p>{{ text() }}</p>
        </div>
        <a class="btn btn--light" routerLink="/contact">{{ button() }}</a>
      </div>
    </section>
  `,
  styles: `
    .cta {
      background: var(--charcoal);
      color: white;
      padding: 72px 0;
    }
    .cta__inner {
      display: flex;
      justify-content: space-between;
      gap: 28px;
      align-items: center;
    }
    h2 {
      font-size: clamp(1.8rem, 3vw, 2.5rem);
      margin-bottom: 10px;
    }
    p {
      color: #c5c9d3;
      max-width: 520px;
      margin: 0;
    }
    .eyebrow {
      color: #93c5fd;
    }
    @media (max-width: 760px) {
      .cta__inner {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class CtaBanner {
  readonly title = input('Have an Idea? Let’s Build It Together.');
  readonly text = input(
    'Tell us about your product, platform or internal system. We will help you shape a practical path forward.',
  );
  readonly button = input("Let's Discuss Your Project");
}
