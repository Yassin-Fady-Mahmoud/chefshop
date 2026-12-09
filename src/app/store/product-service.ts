import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { API_URL } from '../core/api.config';
import { ApiResult } from '../core/services/auth.service';
import { Product } from './product';

export type ProductInput = Omit<Product, 'id'>;

interface ProductsResponse { products: Product[] }
interface ProductResponse { message?: string; product: Product }

/** Products CRUD through the Laravel API. Read = admin + student, write = admin only. */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private url = `${API_URL}/products`;
  private opts = { withCredentials: true }; // send the HttpOnly login cookie

  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async load(): Promise<void> {
    if (!this.isBrowser) return; // the login cookie only exists in the browser, not during SSR
    this.loading.set(true);
    try {
      const res = await firstValueFrom(this.http.get<ProductsResponse>(this.url, this.opts));
      this.products.set(res.products);
      this.error.set(null);
    } catch (e) {
      this.error.set(apiErrorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  async create(data: ProductInput): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<ProductResponse>(this.url, data, this.opts));
      this.products.update(list => [...list, res.product]);
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async update(id: number, changes: Partial<ProductInput>): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.put<ProductResponse>(`${this.url}/${id}`, changes, this.opts));
      this.products.update(list => list.map(p => (p.id === id ? res.product : p)));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async remove(id: number): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.delete<{ message: string }>(`${this.url}/${id}`, this.opts));
      this.products.update(list => list.filter(p => p.id !== id));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }
}
