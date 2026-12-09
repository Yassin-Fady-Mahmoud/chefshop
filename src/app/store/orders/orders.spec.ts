import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { Orders } from './orders';
import { TEST_ORDER } from '../store-test-data';

describe('Orders', () => {
  let fixture: ComponentFixture<Orders>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Orders],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Orders);
    http = TestBed.inject(HttpTestingController);
  });

  it('should list the orders from the API', async () => {
    http.expectOne(`${API_URL}/orders`).flush({ orders: [TEST_ORDER] });
    await fixture.whenStable();
    fixture.detectChanges();

    const order = fixture.nativeElement.querySelector('.order');
    expect(order.textContent).toContain('Order #7');
    expect(order.querySelectorAll('li').length).toBe(2);
  });

  it('should show a message when there are no orders', async () => {
    http.expectOne(`${API_URL}/orders`).flush({ orders: [] });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No orders yet');
  });
});
