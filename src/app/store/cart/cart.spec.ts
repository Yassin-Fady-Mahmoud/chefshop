import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { Cart } from './cart';
import { TEST_PRODUCTS, cartOf } from '../store-test-data';

describe('Cart', () => {
  let component: Cart;
  let fixture: ComponentFixture<Cart>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cart],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Cart);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_URL}/cart`).flush({ cart: cartOf([TEST_PRODUCTS[0], 2]) });
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should show the server cart and total', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(1);
    expect(fixture.nativeElement.querySelector('.summary').textContent).toContain('900');
  });

  it('should ask the server to lower the quantity when − is clicked', async () => {
    (fixture.nativeElement.querySelector('.qty button') as HTMLButtonElement).click();
    const req = http.expectOne(`${API_URL}/cart/items/1`);
    expect(req.request.body).toEqual({ quantity: 1 });
    req.flush({ cart: cartOf([TEST_PRODUCTS[0], 1]) });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.summary').textContent).toContain('450');
  });
});
