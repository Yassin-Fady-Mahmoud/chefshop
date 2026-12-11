// The shape of one product in the store (same as the Laravel ProductResource)
export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

// One line in the cart: a product + how many
export interface CartItem {
  product: Product;
  quantity: number;
}

// The cart as the server sends it (it lives in a server-side session)
export interface CartState {
  items: CartItem[];
  count: number;
  total: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: number | null;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  userId: number;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cash' | 'card';
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

// What the checkout form sends
export interface CheckoutData {
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cash' | 'card';
}
