import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { BudgetService } from './budget.service';
import { TEST_ENTRIES, TEST_SUMMARY } from './budget-test-data';

describe('BudgetService (Laravel API)', () => {
  let service: BudgetService;
  let http: HttpTestingController;
  const entriesUrl = `${API_URL}/budget/entries`;
  const summaryUrl = `${API_URL}/budget/summary`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BudgetService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function loadFromServer() {
    const done = service.load();
    http.expectOne(entriesUrl).flush({ entries: TEST_ENTRIES, departments: ['Kitchen', 'Catering', 'Store'] });
    http.expectOne(summaryUrl).flush(TEST_SUMMARY);
    await done;
  }

  it('should load the entries and the totals from the server', async () => {
    await loadFromServer();
    expect(service.entries().length).toBe(8);
    expect(service.totalIncome()).toBe(57000);
    expect(service.totalExpenses()).toBe(33700);
    expect(service.balance()).toBe(23300);
  });

  it('should use the profit per department calculated by the server', async () => {
    await loadFromServer();
    const kitchen = service.byDepartment().find(d => d.department === 'Kitchen')!;
    expect(kitchen.income).toBe(18000);
    expect(kitchen.expenses).toBe(11700);
    expect(kitchen.profit).toBe(6300);
  });

  it('should send the login cookie with every request', async () => {
    const done = service.load();
    const req = http.expectOne(entriesUrl);
    expect(req.request.withCredentials).toBe(true);
    req.flush({ entries: [] });
    http.expectOne(summaryUrl).flush(TEST_SUMMARY);
    await done;
  });

  it('should add an entry and reload the totals', async () => {
    await loadFromServer();
    const entry = { department: 'Store' as const, type: 'income' as const, description: 'Spices sold', amount: 1000 };

    const result = service.add(entry);
    const post = http.expectOne(entriesUrl);
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual(entry);
    post.flush({ message: 'Entry added.', entry: { ...entry, id: 9 } });
    await Promise.resolve();
    http.expectOne(summaryUrl).flush({ ...TEST_SUMMARY, totals: { income: 58000, expenses: 33700, balance: 24300 } });

    expect(await result).toEqual({ ok: true, message: 'Entry added.' });
    expect(service.entries().length).toBe(9);
    expect(service.totalIncome()).toBe(58000);
  });

  it('should remove an entry', async () => {
    await loadFromServer();

    const result = service.remove(1);
    const del = http.expectOne(`${entriesUrl}/1`);
    expect(del.request.method).toBe('DELETE');
    del.flush({ message: 'Entry deleted.' });
    await Promise.resolve();
    http.expectOne(summaryUrl).flush(TEST_SUMMARY);

    expect((await result).ok).toBe(true);
    expect(service.entries().length).toBe(7);
  });

  it('should show the server validation message', async () => {
    const result = service.add({ department: 'Store', type: 'income', description: 'x', amount: 5 });
    http.expectOne(entriesUrl).flush(
      { message: 'Invalid', errors: { description: ['The description field must be at least 2 characters.'] } },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    expect(await result).toEqual({ ok: false, error: 'The description field must be at least 2 characters.' });
  });

  it('should show an error when the user is not allowed', async () => {
    const done = service.load();
    http.expectOne(entriesUrl).flush({ message: 'You do not have permission to access this resource.' }, { status: 403, statusText: 'Forbidden' });
    http.match(summaryUrl).forEach(r => r.flush(TEST_SUMMARY));
    await done;
    expect(service.error()).toBe('You do not have permission to access this resource.');
  });
});
