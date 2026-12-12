import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { PayrollComponent } from './payroll.component';
import { TEST_STAFF } from './payroll-test-data';

describe('PayrollComponent', () => {
  let fixture: ComponentFixture<PayrollComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayrollComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PayrollComponent);
    http = TestBed.inject(HttpTestingController);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show the staff and the total net pay from the server', async () => {
    http.expectOne(`${API_URL}/payroll/staff`).flush({ staff: TEST_STAFF, totalNet: 39200 });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
    expect(fixture.nativeElement.querySelector('tfoot').textContent).toContain('39,200');
  });
});
