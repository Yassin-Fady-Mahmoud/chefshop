import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { FeesComponent } from './fees.component';
import { TEST_INVOICES, TEST_STUDENTS, TEST_TOTALS } from './fees-test-data';

describe('FeesComponent', () => {
  let fixture: ComponentFixture<FeesComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesComponent);
    http = TestBed.inject(HttpTestingController);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show the invoices and totals from the server', async () => {
    http.expectOne(`${API_URL}/fees`).flush({ invoices: TEST_INVOICES, totals: TEST_TOTALS });
    http.match(`${API_URL}/fees/students`).forEach(r => r.flush({ students: TEST_STUDENTS }));
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(4);
    expect(text).toContain('Mona Hassan');
    expect(text).toContain('8,200');
  });

  it('should show an error when the server cannot be reached', async () => {
    http.expectOne(`${API_URL}/fees`).error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown' });
    http.match(`${API_URL}/fees/students`).forEach(r => r.flush({ students: [] }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.msg.bad').textContent).toContain('Cannot reach the server');
  });
});
