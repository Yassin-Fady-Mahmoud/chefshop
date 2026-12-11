import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../core/api.config';
import { CartService } from './cart-service';
import { TEST_PRODUCTS, cartOf } from './store-test-data';

describe('CartService (server session)', () => {
  let service: CartService;
  let http: HttpTestingController;
  const [pan, saffron] = TEST_PRODUCTS;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CartService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // no unexpected requests

  it('should start empty', () => {
    expect(service.count()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('should load the cart from the server with credentials', async () => {
    const done = service.load();
    const req = http.expectOne(`${API_URL}/cart`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBe(true);
    req.flush({ cart: cartOf([pan, 2]) });
    await done;
    expect(service.count()).toBe(2);
    expect(service.total()).toBe(900);
  });

  it('should send only the product id when adding (the server sets the price)', async () => {
    const done = service.add(saffron);
    const req = http.expectOne(`${API_URL}/cart/items`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ productId: 3, quantity: 1 });
    req.flush({ message: 'Saffron added to cart.', cart: cartOf([saffron, 1]) });
    const result = await done;
    expect(result).toEqual({ ok: true, message: 'Saffron added to cart.' });
    expect(service.items().length).toBe(1);
  });

  it('should change the quantity with PUT', async () => {
    const done = service.setQuantity(1, 3);
    const req = http.expectOne(`${API_URL}/cart/items/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ quantity: 3 });
    req.flush({ cart: cartOf([pan, 3]) });
    await done;
    expect(service.total()).toBe(1350);
  });

  it('should remove a product with DELETE', async () => {
    const done = service.remove(1);
    const req = http.expectOne(`${API_URL}/cart/items/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ cart: cartOf() });
    await done;
    expect(service.count()).toBe(0);
  });

  it('should show a readable error when the server fails', async () => {
    const done = service.add(pan);
    http.expectOne(`${API_URL}/cart/items`).flush({ message: 'Server exploded' }, { status: 500, statusText: 'Error' });
    const result = await done;
    expect(result.ok).toBe(false);
    expect(service.error()).toBe('Server error. Please try again later.');
  });

  it('should reset to empty after checkout', async () => {
    const done = service.load();
    http.expectOne(`${API_URL}/cart`).flush({ cart: cartOf([pan, 1]) });
    await done;
    service.reset();
    expect(service.items().length).toBe(0);
  });
});
