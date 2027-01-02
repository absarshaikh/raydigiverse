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

const MENU = ['Overview', 'Sales', 'Orders', 'Reports', 'Enquiries'] as const;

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
  readonly menu = signal<(typeof MENU)[number]>('Overview');
  readonly menuItems = MENU;
  readonly reports = [
    { name: 'Daily sales summary', detail: 'Sample orders, refunds, and net sales.' },
    { name: 'Product performance', detail: 'Sample units sold for the preview catalogue.' },
    { name: 'Enquiry follow-up', detail: 'Sample open enquiries waiting for a reply.' },
  ];

  readonly points = computed(() => (this.range() === 'week' ? WEEK : MONTH));
  readonly maxOrders = computed(() => Math.max(...this.points().map((point) => point.orders)));
  readonly maxSales = computed(() => Math.max(...this.points().map((point) => point.sales)));
  readonly line = computed(() => this.buildChart('sales', '#22d3ee'));
  readonly orderArea = computed(() => this.buildChart('orders', '#f472b6'));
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
  readonly gauges = computed(() => {
    const latest = this.latest();
    return [
      { label: 'Latest sales', value: latest.sales, peak: this.maxSales(), ratio: latest.sales / this.maxSales() },
      { label: 'Latest orders', value: latest.orders, peak: this.maxOrders(), ratio: latest.orders / this.maxOrders() },
    ];
  });
  readonly mix = computed(() => {
    const points = this.points();
    const groups =
      this.range() === 'week'
        ? [
            { label: 'Mon–Wed', orders: points.slice(0, 3).reduce((sum, point) => sum + point.orders, 0) },
            { label: 'Thu–Fri', orders: points.slice(3, 5).reduce((sum, point) => sum + point.orders, 0) },
            { label: 'Sat–Sun', orders: points.slice(5).reduce((sum, point) => sum + point.orders, 0) },
          ]
        : [
            { label: 'W1–W2', orders: points.slice(0, 2).reduce((sum, point) => sum + point.orders, 0) },
            { label: 'W3–W4', orders: points.slice(2).reduce((sum, point) => sum + point.orders, 0) },
          ];
    const total = groups.reduce((sum, group) => sum + group.orders, 0);
    let offset = 0;
    return groups.map((group) => {
      const share = group.orders / total;
      const slice = { ...group, share, offset };
      offset += share;
      return slice;
    });
  });
  readonly enquiryCount = computed(() => this.kpis()[3].value);

  setRange(range: RangeKey): void {
    this.range.set(range);
    this.activePoint.set(null);
  }

  setMenu(item: (typeof MENU)[number]): void {
    this.menu.set(item);
  }

  showPoint(label: string): void {
    this.activePoint.set(label);
  }

  barHeight(value: number): string {
    return `${Math.round((value / this.maxOrders()) * 100)}%`;
  }

  gaugeDash(ratio: number): string {
    const length = 2 * Math.PI * 28;
    return `${(length * ratio).toFixed(1)} ${length.toFixed(1)}`;
  }

  ringDash(): string {
    return this.gaugeDash(this.latest().orders / this.maxOrders());
  }

  private buildChart(key: 'sales' | 'orders', color: string) {
    const points = this.points();
    const max = Math.max(...points.map((point) => point[key]));
    const width = 320;
    const height = 150;
    const left = 16;
    const right = 16;
    const top = 10;
    const plotBottom = 122;
    const innerWidth = width - left - right;
    const innerHeight = plotBottom - top;
    const coords: LineCoord[] = points.map((point, index) => ({
      label: point.label,
      sales: point.sales,
      orders: point.orders,
      x: left + (points.length === 1 ? innerWidth / 2 : (index * innerWidth) / (points.length - 1)),
      y: top + innerHeight - (point[key] / max) * innerHeight,
    }));
    const path = coords.map((point) => `${point.x},${point.y}`).join(' ');
    const area = `${left},${plotBottom} ${path} ${coords[coords.length - 1].x},${plotBottom}`;
    return { width, height, coords, path, area, color };
  }
}
