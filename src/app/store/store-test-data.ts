// Test data only (used by the store *.spec.ts files). The real products come from the API.
import { CartState, Order, Product } from './product';

export const TEST_PRODUCTS: Product[] = [
  { id: 1, name: 'Chef Frying Pan', category: 'Kitchen Tools', price: 450, image: '/products/frying-pan.svg', description: 'Non-stick 28 cm pan' },
  { id: 3, name: 'Saffron', category: 'Spices', price: 300, image: '/products/saffron.svg', description: 'Premium saffron, 2 g' },
  { id: 4, name: 'Cumin', category: 'Spices', price: 45, image: '/products/cumin.svg', description: 'Ground cumin, 100 g' },
];

export function cartOf(...lines: [Product, number][]): CartState {
  return {
    items: lines.map(([product, quantity]) => ({ product, quantity })),
    count: lines.reduce((sum, [, q]) => sum + q, 0),
    total: lines.reduce((sum, [p, q]) => sum + p.price * q, 0),
  };
}

export const TEST_ORDER: Order = {
  id: 7, userId: 3, customerName: 'Sam Student', phone: '01012345678', address: '12 Tahrir St',
  paymentMethod: 'cash', total: 495, status: 'pending', createdAt: '2026-12-10T10:00:00+02:00',
  items: [
    { productId: 1, name: 'Chef Frying Pan', unitPrice: 450, quantity: 1, lineTotal: 450 },
    { productId: 4, name: 'Cumin', unitPrice: 45, quantity: 1, lineTotal: 45 },
  ],
};
