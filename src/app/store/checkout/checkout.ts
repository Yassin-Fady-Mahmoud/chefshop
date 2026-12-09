import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../cart-service';
import { OrderService } from '../order-service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class Checkout {
  protected readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);

  // Form fields (the name starts with the logged-in user's name)
  protected name = inject(AuthService).user()?.name ?? '';
  protected phone = '';
  protected address = '';
  protected payment: 'cash' | 'card' = 'cash';

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly confirmation = signal<string | null>(null); // server message, e.g. "Order #3 placed successfully."

  constructor() {
    void this.cart.load();
  }

  async placeOrder(): Promise<void> {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.error.set(null);

    const result = await this.orders.place({
      customerName: this.name,
      phone: this.phone,
      address: this.address,
      paymentMethod: this.payment,
    });

    this.submitting.set(false);
    if (result.ok) {
      this.cart.reset(); // the server already emptied the session cart
      this.confirmation.set(result.message ?? 'Order placed.');
    } else {
      this.error.set(result.error ?? 'Could not place the order.');
    }
  }
}
