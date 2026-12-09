import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { ProductList } from './product-list';
import { TEST_PRODUCTS, cartOf } from '../store-test-data';

describe('ProductList', () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    // the page asks the API for the products and the cart
    http.expectOne(`${API_URL}/products`).flush({ products: TEST_PRODUCTS });
    http.expectOne(`${API_URL}/cart`).flush({ cart: cartOf() });
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the products from the API', () => {
    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(3);
  });

  it('should filter by category', async () => {
    component.selectCategory('Spices');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(2);
  });

  it('should add to cart, show "Added ✓" and the server message', async () => {
    const done = component.addToCart(TEST_PRODUCTS[0]);
    fixture.detectChanges();
    const firstButton = fixture.nativeElement.querySelector('.bottom button') as HTMLButtonElement;
    expect(firstButton.textContent).toContain('Added');
    expect(firstButton.classList).toContain('pop');

    const req = http.expectOne(`${API_URL}/cart/items`);
    req.flush({ message: 'Chef Frying Pan added to cart.', cart: cartOf([TEST_PRODUCTS[0], 1]) });
    await done;
    fixture.detectChanges();

    expect(component['cart'].count()).toBe(1);
    expect(fixture.nativeElement.querySelector('.notice').textContent).toContain('added to cart');
  });

  it('should show an error message when the products cannot load', async () => {
    void component['productService'].load();
    http.expectOne(`${API_URL}/products`).error(new ProgressEvent('error')); // API not running
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.state.bad').textContent).toContain('Cannot reach the server');
  });
});
