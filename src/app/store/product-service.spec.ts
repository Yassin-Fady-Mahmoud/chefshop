import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../core/api.config';
import { ProductService } from './product-service';
import { TEST_PRODUCTS } from './store-test-data';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);

    const done = service.load();
    http.expectOne(`${API_URL}/products`).flush({ products: TEST_PRODUCTS });
    await done;
  });

  afterEach(() => http.verify());

  it('should load the products', () => {
    expect(service.products().length).toBe(3);
  });

  it('should add a created product (admin)', async () => {
    const done = service.create({ name: 'Paprika', category: 'Spices', price: 60, image: '', description: '' });
    const req = http.expectOne(`${API_URL}/products`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Product added.', product: { id: 11, name: 'Paprika', category: 'Spices', price: 60, image: '', description: '' } });
    expect((await done).ok).toBe(true);
    expect(service.products().length).toBe(4);
  });

  it('should explain a 403 when a non-admin tries to delete', async () => {
    const done = service.remove(1);
    http.expectOne(`${API_URL}/products/1`).flush(
      { message: 'You do not have permission to access this resource.' },
      { status: 403, statusText: 'Forbidden' },
    );
    const result = await done;
    expect(result.ok).toBe(false);
    expect(result.error).toContain('permission');
    expect(service.products().length).toBe(3); // nothing removed
  });
});
