import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type RangeKey = 'week' | 'month';

type SalesPoint = {
  label: string;
  value: number;
};

const WEEK: SalesPoint[] = [
  { label: 'Mon', value: 18 },
  { label: 'Tue', value: 24 },
  { label: 'Wed', value: 21 },
  { label: 'Thu', value: 32 },
  { label: 'Fri', value: 28 },
  { label: 'Sat', value: 36 },
  { label: 'Sun', value: 30 },
];

const MONTH: SalesPoint[] = [
  { label: 'W1', value: 42 },
  { label: 'W2', value: 51 },
  { label: 'W3', value: 47 },
  { label: 'W4', value: 63 },
];

@Component({
  selector: 'app-admin-preview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-preview.html',
  styleUrl: './admin-preview.scss',
})
export class AdminPreview {
  readonly range = signal<RangeKey>('week');
  readonly reports = [
    { name: 'Daily sales summary', detail: 'Sample orders, refunds, and net sales.' },
    { name: 'Product performance', detail: 'Sample units sold for the preview catalogue.' },
    { name: 'Enquiry follow-up', detail: 'Sample open enquiries waiting for a reply.' },
  ];

  readonly points = computed(() => (this.range() === 'week' ? WEEK : MONTH));
  readonly maxValue = computed(() => Math.max(...this.points().map((point) => point.value)));
  readonly kpis = computed(() =>
    this.range() === 'week'
      ? [
          { label: 'Sample sales', value: '₹1.84L' },
          { label: 'Sample orders', value: '126' },
          { label: 'Avg. order', value: '₹1,460' },
          { label: 'Open enquiries', value: '9' },
        ]
      : [
          { label: 'Sample sales', value: '₹7.12L' },
          { label: 'Sample orders', value: '488' },
          { label: 'Avg. order', value: '₹1,459' },
          { label: 'Open enquiries', value: '17' },
        ],
  );

  setRange(range: RangeKey): void {
    this.range.set(range);
  }

  barHeight(value: number): string {
    return `${Math.round((value / this.maxValue()) * 100)}%`;
  }
}
