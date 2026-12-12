import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../../core/api-error';
import { API_URL } from '../../core/api.config';
import { ApiResult } from '../../core/services/auth.service';
import { EMPTY_TOTALS, FeeTotals, Invoice, NewInvoice, Student } from './fees-data';

interface FeesResponse { invoices: Invoice[]; totals: FeeTotals }
interface InvoiceResponse { message?: string; invoice: Invoice }

/**
 * Milestone 2: student fees live in the Laravel database (no more localStorage).
 * - Admin + accountant: all invoices, create, mark paid, delete
 * - Student: the server only returns THEIR OWN invoices
 * - The totals (billed / collected / outstanding) are calculated by the server
 */
@Injectable({ providedIn: 'root' })
export class FeesService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly url = `${API_URL}/fees`;
  private readonly opts = { withCredentials: true };

  // Signals, so the page updates by itself
  readonly invoices = signal<Invoice[]>([]);
  readonly totals = signal<FeeTotals>(EMPTY_TOTALS);
  readonly students = signal<Student[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Same names as Milestone 1, so the HTML did not have to change
  readonly totalBilled = computed(() => this.totals().billed);
  readonly totalPaid = computed(() => this.totals().paid);
  readonly outstanding = computed(() => this.totals().outstanding);

  /** Loads the invoices (and the totals) this user is allowed to see. */
  async load(): Promise<void> {
    if (!this.isBrowser) return;
    this.loading.set(true);
    try {
      const res = await firstValueFrom(this.http.get<FeesResponse>(this.url, this.opts));
      this.invoices.set(res.invoices);
      this.totals.set(res.totals);
      this.error.set(null);
    } catch (e) {
      this.error.set(apiErrorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  /** The students for the "Create invoice" form (admin + accountant only). */
  async loadStudents(): Promise<void> {
    if (!this.isBrowser) return;
    try {
      const res = await firstValueFrom(this.http.get<{ students: Student[] }>(`${this.url}/students`, this.opts));
      this.students.set(res.students);
    } catch {
      this.students.set([]);
    }
  }

  async createInvoice(data: NewInvoice): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<InvoiceResponse>(this.url, data, this.opts));
      await this.load(); // the server recalculates the totals
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async markPaid(id: number): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<InvoiceResponse>(`${this.url}/${id}/pay`, {}, this.opts));
      await this.load();
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async remove(id: number): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.delete<{ message: string }>(`${this.url}/${id}`, this.opts));
      await this.load();
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }
}
