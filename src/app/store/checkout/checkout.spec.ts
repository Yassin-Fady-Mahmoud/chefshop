import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { Checkout } from './checkout';
import { TEST_ORDER, TEST_PRODUCTS, cartOf } from '../store-test-data';

describe('Checkout', () => {
  let component: Checkout;
  let fixture: ComponentFixture<Checkout>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Checkout);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_URL}/cart`).flush({ cart: cartOf([TEST_PRODUCTS[0], 1]) });
    await fixture.whenStable();
    fixture.detectChanges();

    component['name'] = 'Sam Student';
    component['phone'] = '01012345678';
    component['address'] = '12 Tahrir St';
  });

  it('should post the order and show the server confirmation', async () => {
    const done = component.placeOrder();
    const req = http.expectOne(`${API_URL}/orders`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      customerName: 'Sam Student', phone: '01012345678', address: '12 Tahrir St', paymentMethod: 'cash',
    });
    req.flush({ message: 'Order #7 placed successfully.', order: TEST_ORDER }, { status: 201, statusText: 'Created' });
    await done;
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Order #7 placed successfully.');
    expect(component['cart'].count()).toBe(0);
  });

  it('should show the validation message from the server (422)', async () => {
    const done = component.placeOrder();
    http.expectOne(`${API_URL}/orders`).flush(
      { message: 'Invalid', errors: { phone: ['The phone must be 11 digits and start with 01.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    await done;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('11 digits');
  });
});
