import { Routes } from '@angular/router';
import { roleGuard } from '../core/guards/auth.guard';
import { ProductList } from './product-list/product-list';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';

export const STORE_ROUTES: Routes = [
  { path: '', component: ProductList },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout },
  {
    path: 'orders',
    loadComponent: () => import('./orders/orders').then(m => m.Orders),
    title: 'Orders | ChefShop',
  },
  {
    path: 'manage',
    canActivate: [roleGuard], data: { roles: ['admin'] }, // the server checks this too (403)
    loadComponent: () => import('./manage-products/manage-products').then(m => m.ManageProducts),
    title: 'Manage products | ChefShop',
  },
];
