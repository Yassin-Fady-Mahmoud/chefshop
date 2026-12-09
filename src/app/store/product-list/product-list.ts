import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CATEGORIES } from '../products-data';
import { Product } from '../product';
import { CartService } from '../cart-service';
import { ProductService } from '../product-service';
import { SoundService } from '../sound-service';

@Component({
  imports: [RouterLink],
  selector: 'app-product-list',
  styleUrl: './product-list.css',
  templateUrl: './product-list.html',
})
export class ProductList {
  protected readonly cart = inject(CartService);
  protected readonly productService = inject(ProductService);
  protected readonly auth = inject(AuthService);
  private readonly sound = inject(SoundService);
  protected readonly categories = CATEGORIES;
  protected readonly selectedCategory = signal('All');

  // Animation state
  protected readonly popId = signal<number | null>(null); // which button is popping
  protected readonly cartBump = signal(false);            // is the cart button bumping
  private popTimer?: ReturnType<typeof setTimeout>;

  // Feedback message from the server (success or error)
  protected readonly notice = signal<{ ok: boolean; text: string } | null>(null);
  private noticeTimer?: ReturnType<typeof setTimeout>;

  // Only the products of the chosen category
  protected readonly filteredProducts = computed(() => {
    const all = this.productService.products();
    const category = this.selectedCategory();
    return category === 'All' ? all : all.filter(p => p.category === category);
  });

  constructor() {
    void this.productService.load();
    void this.cart.load();
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  // Add to cart (server session) + ding + pop + bump
  async addToCart(product: Product): Promise<void> {
    this.sound.ding();
    clearTimeout(this.popTimer);       // handles fast double-clicks
    this.popId.set(product.id);
    this.cartBump.set(true);
    this.popTimer = setTimeout(() => {
      this.popId.set(null);
      this.cartBump.set(false);
    }, 600);

    const result = await this.cart.add(product);
    this.showNotice(result.ok, result.ok ? result.message ?? 'Added to cart.' : result.error ?? 'Request failed.');
  }

  private showNotice(ok: boolean, text: string): void {
    clearTimeout(this.noticeTimer);
    this.notice.set({ ok, text });
    this.noticeTimer = setTimeout(() => this.notice.set(null), 2500);
  }
}
