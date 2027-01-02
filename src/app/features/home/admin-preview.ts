import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type RangeKey = 'week' | 'month';

type ChartPoint = {
  label: string;
  sales: number;
  orders: number;
};

type LineCoord = {
  label: string;
  sales: number;
  orders: number;
  x: number;
  y: number;
};

const WEEK: ChartPoint[] = [
  { label: 'Mon', sales: 18, orders: 12 },
  { label: 'Tue', sales: 24, orders: 16 },
  { label: 'Wed', sales: 21, orders: 14 },
  { label: 'Thu', sales: 32, orders: 22 },
  { label: 'Fri', sales: 28, orders: 19 },
  { label: 'Sat', sales: 36, orders: 25 },
  { label: 'Sun', sales: 30, orders: 21 },
];

const MONTH: ChartPoint[] = [
  { label: 'W1', sales: 42, orders: 28 },
  { label: 'W2', sales: 51, orders: 34 },
  { label: 'W3', sales: 47, orders: 31 },
  { label: 'W4', sales: 63, orders: 41 },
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
  readonly activePoint = signal<string | null>(null);
  readonly reports = [
    { name: 'Daily sales summary', detail: 'Sample orders, refunds, and net sales.' },
    { name: 'Product performance', detail: 'Sample units sold for the preview catalogue.' },
    { name: 'Enquiry follow-up', detail: 'Sample open enquiries waiting for a reply.' },
  ];

  readonly points = computed(() => (this.range() === 'week' ? WEEK : MONTH));
  readonly maxOrders = computed(() => Math.max(...this.points().map((point) => point.orders)));
  readonly line = computed(() => {
    const points = this.points();
    const max = Math.max(...points.map((point) => point.sales));
    const width = 320;
    const height = 176;
    const left = 18;
    const right = 18;
    const top = 12;
    const plotBottom = 146;
    const innerWidth = width - left - right;
    const innerHeight = plotBottom - top;
    const coords: LineCoord[] = points.map((point, index) => ({
      label: point.label,
      sales: point.sales,
      orders: point.orders,
      x: left + (points.length === 1 ? innerWidth / 2 : (index * innerWidth) / (points.length - 1)),
      y: top + innerHeight - (point.sales / max) * innerHeight,
    }));
    const path = coords.map((point) => `${point.x},${point.y}`).join(' ');
    const area = `${left},${plotBottom} ${path} ${coords[coords.length - 1].x},${plotBottom}`;
    return { width, height, coords, path, area };
  });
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
  readonly insight = computed(() => {
    const peak = this.points().reduce((best, point) => (point.sales > best.sales ? point : best));
    const span = this.range() === 'week' ? 'day' : 'week';
    return `${peak.label} is the sample peak ${span}: ${peak.sales} sales and ${peak.orders} orders.`;
  });
  readonly latest = computed(() => this.points()[this.points().length - 1]);
  readonly readout = computed(() => {
    const label = this.activePoint();
    const point = this.points().find((item) => item.label === label) ?? this.latest();
    return `${point.label} · ${point.sales} sample sales · ${point.orders} sample orders`;
  });

  setRange(range: RangeKey): void {
    this.range.set(range);
    this.activePoint.set(null);
  }

  showPoint(label: string): void {
    this.activePoint.set(label);
  }

  barHeight(value: number): string {
    return `${Math.round((value / this.maxOrders()) * 100)}%`;
  }
}
