import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { PayrollService } from './payroll.service';
import { TEST_REPORT, TEST_STAFF } from './payroll-test-data';

describe('PayrollService (Laravel API)', () => {
  let service: PayrollService;
  let http: HttpTestingController;
  const staffUrl = `${API_URL}/payroll/staff`;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PayrollService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function loadFromServer() {
    const done = service.load();
    http.expectOne(staffUrl).flush({ staff: TEST_STAFF, totalNet: 39200 });
    await done;
  }

  it('should use the net pay calculated by the server', async () => {
    await loadFromServer();
    expect(service.net(service.staff()[0])).toBe(16500);
    expect(service.totalNet()).toBe(39200);
  });

  it('should send the login cookie', async () => {
    const done = service.load();
    const req = http.expectOne(staffUrl);
    expect(req.request.withCredentials).toBe(true);
    req.flush({ staff: [], totalNet: 0 });
    await done;
  });

  it('should send an allowance change and reload the totals', async () => {
    const result = service.update(3, { allowances: 1500 });
    const req = http.expectOne(`${staffUrl}/3`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ allowances: 1500 });
    req.flush({ message: "Hany Samir's pay updated.", staff: { ...TEST_STAFF[2], allowances: 1500, netPay: 8900 } });
    await Promise.resolve();
    http.expectOne(staffUrl).flush({ staff: TEST_STAFF, totalNet: 40200 });

    expect((await result).ok).toBe(true);
    expect(service.totalNet()).toBe(40200);
  });

  it('should ask the server for the monthly JSON report', async () => {
    const result = service.report('2026-12');
    const req = http.expectOne(r => r.url === `${API_URL}/payroll/report`);
    expect(req.request.params.get('month')).toBe('2026-12');
    req.flush(TEST_REPORT);

    const r = await result;
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.report.totalNetPay).toBe(39200);
      expect(r.report.staff.length).toBe(3);
    }
  });

  it('should show the server message when deductions are too high (422)', async () => {
    const result = service.update(3, { deductions: 99999 });
    http.expectOne(`${staffUrl}/3`).flush(
      { message: 'Invalid', errors: { deductions: ['Deductions cannot be more than salary + allowances.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    await Promise.resolve();
    http.expectOne(staffUrl).flush({ staff: TEST_STAFF, totalNet: 39200 }); // old values come back

    expect((await result).error).toContain('Deductions cannot be more');
  });
});
