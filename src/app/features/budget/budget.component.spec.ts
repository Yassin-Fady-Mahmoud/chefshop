import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../core/api.config';
import { BudgetComponent } from './budget.component';
import { TEST_ENTRIES, TEST_SUMMARY } from './budget-test-data';

describe('BudgetComponent', () => {
  let component: BudgetComponent;
  let fixture: ComponentFixture<BudgetComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BudgetComponent);
    component = fixture.componentInstance;

    // the page asks the server for its data
    http.expectOne(`${API_URL}/budget/entries`).flush({ entries: TEST_ENTRIES });
    http.expectOne(`${API_URL}/budget/summary`).flush(TEST_SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the totals from the server', () => {
    const boxes = fixture.nativeElement.querySelectorAll('.summary strong');
    expect(boxes[0].textContent).toContain('57,000');
    expect(boxes[2].textContent).toContain('23,300');
  });

  it('should show one row per department in the profit table', () => {
    const firstTableRows = fixture.nativeElement.querySelector('table tbody').querySelectorAll('tr');
    expect(firstTableRows.length).toBe(3);
  });

  it('should list every entry from the server', () => {
    const tables = fixture.nativeElement.querySelectorAll('table tbody');
    expect(tables[1].querySelectorAll('tr').length).toBe(8);
  });
});
