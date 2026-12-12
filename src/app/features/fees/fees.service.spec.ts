import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { FeesService } from './fees.service';
import { TEST_INVOICES, TEST_TOTALS } from './fees-test-data';

describe('FeesService (Laravel API)', () => {
  let service: FeesService;
  let http: HttpTestingController;
  const url = `${API_URL}/fees`;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(FeesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // no unexpected requests

  async function loadFromServer() {
    const done = service.load();
    http.expectOne(url).flush({ invoices: TEST_INVOICES, totals: TEST_TOTALS });
    await done;
  }

  it('should load the invoices with the login cookie', async () => {
    const done = service.load();
    const req = http.expectOne(url);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBe(true);
    req.flush({ invoices: TEST_INVOICES, totals: TEST_TOTALS });
    await done;
    expect(service.invoices().length).toBe(4);
  });

  it('should use the totals calculated by the server', async () => {
    await loadFromServer();
    expect(service.totalBilled()).toBe(15200);
    expect(service.totalPaid()).toBe(7000);
    expect(service.outstanding()).toBe(8200);
  });

  it('should create an invoice and reload the list', async () => {
    const data = { studentUsername: 'mona', module: 'Knife Skills', amount: 3000, dueDate: '2026-12-31' };
    const result = service.createInvoice(data);

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush({ message: 'Invoice #5 created.', invoice: { ...data, id: 5, studentName: 'Mona Hassan', status: 'unpaid', paidOn: null } }, { status: 201, statusText: 'Created' });
    await Promise.resolve();
    http.expectOne(url).flush({ invoices: TEST_INVOICES, totals: { billed: 18200, paid: 7000, outstanding: 11200 } });

    expect(await result).toEqual({ ok: true, message: 'Invoice #5 created.' });
    expect(service.totalBilled()).toBe(18200);
  });

  it('should mark an invoice paid on the server', async () => {
    const result = service.markPaid(2);
    const req = http.expectOne(`${url}/2/pay`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Invoice #2 marked as paid.', invoice: { ...TEST_INVOICES[1], status: 'paid', paidOn: '2026-12-12' } });
    await Promise.resolve();
    http.expectOne(url).flush({ invoices: TEST_INVOICES, totals: TEST_TOTALS });

    expect((await result).message).toContain('marked as paid');
  });

  it('should show the server message when a student is refused (403)', async () => {
    const result = service.markPaid(3);
    http.expectOne(`${url}/3/pay`).flush(
      { message: 'You do not have permission to access this resource.' },
      { status: 403, statusText: 'Forbidden' },
    );
    const r = await result;
    expect(r.ok).toBe(false);
    expect(r.error).toContain('permission');
  });

  it('should show the validation message from the server (422)', async () => {
    const result = service.createInvoice({ studentUsername: 'mona', module: 'Knife Skills', amount: 0, dueDate: '2026-12-31' });
    http.expectOne(url).flush(
      { message: 'Invalid', errors: { amount: ['The amount must be more than 0.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    expect((await result).error).toBe('The amount must be more than 0.');
  });
});
