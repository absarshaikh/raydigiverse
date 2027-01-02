import { Component, HostListener, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type ProductView = {
  label: string;
  src: string;
  srcset: string;
  thumb: string;
};

type DemoProduct = {
  id: string;
  name: string;
  category: string;
  blurb: string;
  price: number;
  image: string;
  views: ProductView[];
};

type CardTilt = {
  rx: number;
  ry: number;
};

function view(label: string, base: string): ProductView {
  return {
    label,
    src: `products/${base}.webp`,
    srcset: `products/${base}-420.webp 420w, products/${base}.webp 720w`,
    thumb: `products/${base}-thumb.webp`,
  };
}

const PRODUCTS: DemoProduct[] = [
  {
    id: 'citrus',
    name: 'Citrus Spark',
    category: 'Sample beverage',
    blurb: 'A chilled citrus drink for the preview shelf.',
    price: 149,
    image: 'products/citrus-spark-thumb.webp',
    views: [view('Front', 'citrus-spark'), view('Angle', 'citrus-spark-angle'), view('Detail', 'citrus-spark-detail')],
  },
  {
    id: 'brew',
    name: 'Night Orchard Brew',
    category: 'Sample beverage',
    blurb: 'Cold brew in a dark bottle, shown as a sample.',
    price: 189,
    image: 'products/night-orchard-brew-thumb.webp',
    views: [view('Front', 'night-orchard-brew'), view('Angle', 'night-orchard-brew-angle'), view('Detail', 'night-orchard-brew-detail')],
  },
  {
    id: 'hoops',
    name: 'Mira Gold Hoops',
    category: 'Sample jewellery',
    blurb: 'Polished hoops from the sample jewellery edit.',
    price: 2450,
    image: 'products/mira-gold-hoops-thumb.webp',
    views: [view('Front', 'mira-gold-hoops'), view('Angle', 'mira-gold-hoops-angle'), view('Detail', 'mira-gold-hoops-detail')],
  },
  {
    id: 'tote',
    name: 'Linen Market Tote',
    category: 'Sample lifestyle',
    blurb: 'A linen tote for the sample lifestyle shelf.',
    price: 890,
    image: 'products/linen-market-tote-thumb.webp',
    views: [view('Front', 'linen-market-tote'), view('Angle', 'linen-market-tote-angle'), view('Detail', 'linen-market-tote-detail')],
  },
];

@Component({
  selector: 'app-shop-preview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './shop-preview.html',
  styleUrl: './shop-preview.scss',
})
export class ShopPreview {
  readonly products = PRODUCTS;
  readonly favorites = signal<ReadonlySet<string>>(new Set());
  readonly cart = signal<Readonly<Record<string, number>>>({});
  readonly cartOpen = signal(false);
  readonly notice = signal('');
  readonly chosenViews = signal<Readonly<Record<string, number>>>({});
  readonly hovering = signal<string | null>(null);
  readonly tilts = signal<Readonly<Record<string, CardTilt>>>({});
  private tiltRect: DOMRect | null = null;
  private tiltFrame = 0;
  private tiltPoint = { id: '', x: 0, y: 0 };

  readonly favoriteCount = computed(() => this.favorites().size);
  readonly cartCount = computed(() =>
    Object.values(this.cart()).reduce((total, qty) => total + qty, 0),
  );
  readonly cartLines = computed(() =>
    this.products
      .filter((product) => (this.cart()[product.id] ?? 0) > 0)
      .map((product) => ({
        ...product,
        qty: this.cart()[product.id] ?? 0,
      })),
  );
  readonly cartTotal = computed(() =>
    this.cartLines().reduce((total, line) => total + line.price * line.qty, 0),
  );

  formatPrice(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  isFavorite(id: string): boolean {
    return this.favorites().has(id);
  }

  qtyInCart(id: string): number {
    return this.cart()[id] ?? 0;
  }

  shownView(product: DemoProduct): number {
    const chosen = this.chosenViews()[product.id];
    if (chosen !== undefined) {
      return chosen;
    }
    return this.hovering() === product.id ? product.views.length - 1 : 0;
  }

  shownImage(product: DemoProduct): ProductView {
    return product.views[this.shownView(product)] ?? product.views[0];
  }

  tiltX(id: string): string {
    return `${this.tilts()[id]?.rx ?? 0}deg`;
  }

  tiltY(id: string): string {
    return `${this.tilts()[id]?.ry ?? 0}deg`;
  }

  previewHover(event: PointerEvent, id: string): void {
    this.hovering.set(id);
    this.tiltRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  }

  selectView(id: string, index: number): void {
    this.chosenViews.set({ ...this.chosenViews(), [id]: index });
  }

  tiltCard(event: PointerEvent, id: string): void {
    if (event.pointerType !== 'mouse' || this.prefersReducedMotion()) {
      return;
    }
    this.tiltPoint = { id, x: event.clientX, y: event.clientY };
    if (this.tiltFrame) {
      return;
    }
    this.tiltFrame = requestAnimationFrame(() => {
      this.tiltFrame = 0;
      const rect = this.tiltRect;
      if (!rect || rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = (this.tiltPoint.x - rect.left) / rect.width - 0.5;
      const y = (this.tiltPoint.y - rect.top) / rect.height - 0.5;
      this.tilts.set({
        ...this.tilts(),
        [this.tiltPoint.id]: { rx: Number((-y * 8).toFixed(2)), ry: Number((x * 10).toFixed(2)) },
      });
    });
  }

  leaveCard(id: string): void {
    if (this.tiltFrame) {
      cancelAnimationFrame(this.tiltFrame);
      this.tiltFrame = 0;
    }
    this.tiltRect = null;
    if (this.hovering() === id) {
      this.hovering.set(null);
    }
    const next = { ...this.tilts() };
    delete next[id];
    this.tilts.set(next);
  }

  toggleFavorite(product: DemoProduct): void {
    const next = new Set(this.favorites());
    if (next.has(product.id)) {
      next.delete(product.id);
      this.notice.set(`${product.name} removed from favourites.`);
    } else {
      next.add(product.id);
      this.notice.set(`${product.name} saved to favourites.`);
    }
    this.favorites.set(next);
  }

  addToCart(product: DemoProduct): void {
    this.cart.set({ ...this.cart(), [product.id]: this.qtyInCart(product.id) + 1 });
    this.cartOpen.set(true);
    this.notice.set(`${product.name} added to the preview cart.`);
  }

  changeQty(id: string, delta: number): void {
    const nextQty = this.qtyInCart(id) + delta;
    const next = { ...this.cart() };
    if (nextQty <= 0) {
      delete next[id];
    } else {
      next[id] = nextQty;
    }
    this.cart.set(next);
  }

  toggleCart(): void {
    this.cartOpen.update((open) => !open);
  }

  closeCart(): void {
    this.cartOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeCart();
  }

  private prefersReducedMotion(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
