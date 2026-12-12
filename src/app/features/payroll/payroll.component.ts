import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiResult } from '../../core/services/auth.service';
import { PayrollService } from './payroll.service';
import { JOBS, Staff } from './payroll-data';

@Component({
  selector: 'app-payroll',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './payroll.component.html',
  styleUrl: './payroll.component.css',
})
export class PayrollComponent {
  protected readonly payroll = inject(PayrollService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly jobs = JOBS;

  // Report month, e.g. '2026-12'
  protected month = new Date().toISOString().slice(0, 7);

  // Add-staff form
  protected name = '';
  protected job: Staff['job'] = 'Chef';
  protected baseSalary: number | null = null;

  // Success / error message from the server
  protected readonly notice = signal<{ ok: boolean; text: string } | null>(null);

  constructor() {
    // Milestone 2: the data comes from the Laravel API
    void this.payroll.load();
  }

  async addStaff(): Promise<void> {
    if (!this.name || !this.baseSalary || this.baseSalary <= 0) return;
    const result = await this.payroll.addStaff({ name: this.name, job: this.job, baseSalary: this.baseSalary });
    this.showResult(result);
    if (result.ok) {
      this.name = '';
      this.baseSalary = null;
    }
  }

  // Called when an allowance or deduction box changes
  async setNumber(s: Staff, field: 'allowances' | 'deductions', input: HTMLInputElement): Promise<void> {
    const result = await this.payroll.update(s.id, { [field]: Math.max(0, Number(input.value) || 0) });
    this.showResult(result);
    // The server refused it (e.g. deductions too high): put the saved value back in the box
    if (!result.ok) input.value = String(s[field]);
  }

  async remove(s: Staff): Promise<void> {
    this.showResult(await this.payroll.remove(s.id));
  }

  // The server builds the report; the browser only saves it as a .json file
  async downloadReport(): Promise<void> {
    const result = await this.payroll.report(this.month);
    if (!result.ok) {
      this.notice.set({ ok: false, text: result.error });
      return;
    }
    if (this.isBrowser) {
      const blob = new Blob([JSON.stringify(result.report, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `salary-report-${this.month}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
    this.notice.set({ ok: true, text: `Salary report for ${this.month} downloaded (total net pay ${result.report.totalNetPay.toLocaleString()} EGP).` });
  }

  private showResult(result: ApiResult): void {
    this.notice.set({ ok: result.ok, text: (result.ok ? result.message : result.error) ?? '' });
  }
}
