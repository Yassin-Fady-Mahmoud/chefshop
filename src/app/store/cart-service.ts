import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { API_URL } from '../core/api.config';
import { ApiResult } from '../core/services/auth.service';
import { CartState, Product } from './product';

interface CartResponse { message?: string; cart: CartState }

const EMPTY: CartState = { items: [], count: 0, total: 0 };

/**
 * Milestone 2 bonus: the cart lives in a SERVER-SIDE SESSION (Laravel).
 * The browser keeps no cart data any more, only a copy of the server's answer in a signal,
 * so the pages still update by themselves. Prices and the total are calculated by the server.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private url = `${API_URL}/cart`;
  private opts = { withCredentials: true }; // sends the login cookie + the session cookie

  private readonly state = signal<CartState>(EMPTY);
  readonly items = computed(() => this.state().items);
  readonly count = computed(() => this.state().count);
  readonly total = computed(() => this.state().total);
  readonly error = signal<string | null>(null);

  constructor() {
    if (this.isBrowser) localStorage.removeItem('chefshop-cart'); // Milestone 1 cart, not used any more
  }

  load(): Promise<ApiResult> {
    if (!this.isBrowser) return Promise.resolve({ ok: true });
    return this.run(this.http.get<CartResponse>(this.url, this.opts));
  }

  add(product: Product, quantity = 1): Promise<ApiResult> {
    return this.run(this.http.post<CartResponse>(`${this.url}/items`, { productId: product.id, quantity }, this.opts));
  }

  /** quantity 0 removes the line */
  setQuantity(productId: number, quantity: number): Promise<ApiResult> {
    return this.run(this.http.put<CartResponse>(`${this.url}/items/${productId}`, { quantity: Math.max(0, quantity) }, this.opts));
  }

  remove(productId: number): Promise<ApiResult> {
    return this.run(this.http.delete<CartResponse>(`${this.url}/items/${productId}`, this.opts));
  }

  clear(): Promise<ApiResult> {
    return this.run(this.http.delete<CartResponse>(this.url, this.opts));
  }

  /** The server empties the cart after checkout; mirror that without another request. */
  reset(): void {
    this.state.set(EMPTY);
  }

  private async run(request: Observable<CartResponse>): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(request);
      this.state.set(res.cart);
      this.error.set(null);
      return { ok: true, message: res.message };
    } catch (e) {
      const message = apiErrorMessage(e);
      this.error.set(message);
      return { ok: false, error: message };
    }
  }
}
