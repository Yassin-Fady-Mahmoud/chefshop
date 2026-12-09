import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { API_URL } from '../core/api.config';
import { ApiResult } from '../core/services/auth.service';
import { CheckoutData, Order, OrderStatus } from './product';

interface OrderResponse { message?: string; order: Order }

/** Orders CRUD. Student: create + read own. Admin: read all, change status, delete. */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private url = `${API_URL}/orders`;
  private opts = { withCredentials: true };

  readonly orders = signal<Order[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async load(): Promise<void> {
    if (!this.isBrowser) return;
    this.loading.set(true);
    try {
      const res = await firstValueFrom(this.http.get<{ orders: Order[] }>(this.url, this.opts));
      this.orders.set(res.orders);
      this.error.set(null);
    } catch (e) {
      this.error.set(apiErrorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  /** Checkout: the server turns the session cart into an order and empties the cart. */
  async place(data: CheckoutData): Promise<ApiResult & { order?: Order }> {
    try {
      const res = await firstValueFrom(this.http.post<OrderResponse>(this.url, data, this.opts));
      this.orders.update(list => [res.order, ...list]);
      return { ok: true, message: res.message, order: res.order };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async setStatus(id: number, status: OrderStatus): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.put<OrderResponse>(`${this.url}/${id}`, { status }, this.opts));
      this.orders.update(list => list.map(o => (o.id === id ? res.order : o)));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async remove(id: number): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.delete<{ message: string }>(`${this.url}/${id}`, this.opts));
      this.orders.update(list => list.filter(o => o.id !== id));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }
}
