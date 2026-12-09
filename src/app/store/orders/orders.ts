import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderStatus } from '../product';
import { OrderService } from '../order-service';

// Student: own orders. Admin: every order + change status + delete.
@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-orders',
  styleUrl: './orders.css',
  templateUrl: './orders.html',
})
export class Orders {
  protected readonly orderService = inject(OrderService);
  protected readonly isAdmin = inject(AuthService).hasRole('admin');
  protected readonly statuses: OrderStatus[] = ['pending', 'confirmed', 'delivered', 'cancelled'];
  protected readonly notice = signal<{ ok: boolean; text: string } | null>(null);

  constructor() {
    void this.orderService.load();
  }

  async changeStatus(id: number, status: string): Promise<void> {
    this.show(await this.orderService.setStatus(id, status as OrderStatus));
  }

  async remove(id: number): Promise<void> {
    this.show(await this.orderService.remove(id));
  }

  private show(result: { ok: boolean; message?: string; error?: string }): void {
    this.notice.set({ ok: result.ok, text: (result.ok ? result.message : result.error) ?? '' });
  }
}
