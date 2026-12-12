import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiResult } from '../../core/services/auth.service';
import { FeesService } from './fees.service';
import { MODULES } from './fees-data';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './fees.component.html',
  styleUrl: './fees.component.css',
})
export class FeesComponent {
  private readonly auth = inject(AuthService);
  protected readonly fees = inject(FeesService);
  protected readonly modules = MODULES;

  // Students only see their own invoices and can't create or mark paid
  // (the server enforces this too: it filters the list and answers 403)
  protected readonly isStudent = computed(() => this.auth.role() === 'student');

  // Tabs: All / Unpaid / Paid (history)
  protected readonly tab = signal<'all' | 'unpaid' | 'paid'>('all');

  // Success / error message from the server
  protected readonly notice = signal<{ ok: boolean; text: string } | null>(null);
  protected readonly busy = signal(false);

  // Form fields
  protected studentUsername = '';
  protected module = MODULES[0];
  protected amount: number | null = null;
  protected dueDate = '';

  // The server already sent only the invoices this user may see
  protected readonly visibleInvoices = computed(() => {
    const all = this.fees.invoices();
    return this.tab() === 'all' ? all : all.filter(i => i.status === this.tab());
  });

  constructor() {
    // Milestone 2: the data comes from the Laravel API
    void this.fees.load();
    if (!this.isStudent()) {
      void this.fees.loadStudents().then(() => {
        this.studentUsername ||= this.fees.students()[0]?.username ?? '';
      });
    }
  }

  async createInvoice(): Promise<void> {
    if (!this.studentUsername || !this.amount || this.amount <= 0 || !this.dueDate) return;
    this.busy.set(true);
    const result = await this.fees.createInvoice({
      studentUsername: this.studentUsername,
      module: this.module,
      amount: this.amount,
      dueDate: this.dueDate,
    });
    this.busy.set(false);
    this.showResult(result);
    if (result.ok) {
      this.amount = null;
      this.dueDate = '';
    }
  }

  async markPaid(id: number): Promise<void> {
    this.showResult(await this.fees.markPaid(id));
  }

  async remove(id: number): Promise<void> {
    this.showResult(await this.fees.remove(id));
  }

  private showResult(result: ApiResult): void {
    this.notice.set({ ok: result.ok, text: (result.ok ? result.message : result.error) ?? '' });
  }
}
