import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../cart-service';

@Component({
  imports: [RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart {
  protected readonly cart = inject(CartService);
  protected readonly busy = signal(false); // stops double clicks while the server answers

  constructor() {
    void this.cart.load();
  }

  async change(productId: number, quantity: number): Promise<void> {
    await this.guard(() => this.cart.setQuantity(productId, quantity));
  }

  async remove(productId: number): Promise<void> {
    await this.guard(() => this.cart.remove(productId));
  }

  private async guard(action: () => Promise<unknown>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await action();
    } finally {
      this.busy.set(false);
    }
  }
}
