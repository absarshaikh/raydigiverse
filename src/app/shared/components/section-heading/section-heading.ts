import { Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  standalone: true,
  template: `
    <div class="heading">
      @if (eyebrow()) {
        <p class="eyebrow">{{ eyebrow() }}</p>
      }
      <h2>{{ title() }}</h2>
      @if (text()) {
        <p class="lead">{{ text() }}</p>
      }
    </div>
  `,
  styles: `
    .heading {
      margin-bottom: 36px;
      max-width: 720px;
    }
    h2 {
      font-size: clamp(1.8rem, 3vw, 2.6rem);
    }
  `,
})
export class SectionHeading {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly text = input('');
}
