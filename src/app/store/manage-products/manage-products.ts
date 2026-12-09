import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORIES } from '../products-data';
import { Product } from '../product';
import { ProductInput, ProductService } from '../product-service';

// Admin only: add, edit and delete products (the products CRUD of the REST API).
@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-manage-products',
  styleUrl: './manage-products.css',
  templateUrl: './manage-products.html',
})
export class ManageProducts {
  protected readonly productService = inject(ProductService);
  protected readonly categories = CATEGORIES.filter(c => c !== 'All');
  protected readonly notice = signal<{ ok: boolean; text: string } | null>(null);

  protected draft: ProductInput = this.emptyDraft();

  constructor() {
    void this.productService.load();
  }

  async add(): Promise<void> {
    const result = await this.productService.create(this.draft);
    this.show(result);
    if (result.ok) this.draft = this.emptyDraft();
  }

  async save(product: Product): Promise<void> {
    const { id, ...changes } = product;
    this.show(await this.productService.update(id, changes));
  }

  async remove(product: Product): Promise<void> {
    this.show(await this.productService.remove(product.id));
  }

  private show(result: { ok: boolean; message?: string; error?: string }): void {
    this.notice.set({ ok: result.ok, text: (result.ok ? result.message : result.error) ?? '' });
  }

  private emptyDraft(): ProductInput {
    return { name: '', category: 'Spices', price: 0, image: '/products/saffron.svg', description: '' };
  }
}
