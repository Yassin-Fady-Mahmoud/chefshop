import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../../core/api-error';
import { API_URL } from '../../core/api.config';
import { MonitoringService } from '../../core/monitoring/monitoring.service';
import { ApiResult } from '../../core/services/auth.service';
import { BudgetEntry, BudgetSummary, EMPTY_SUMMARY } from './budget-data';

interface EntryResponse { message?: string; entry: BudgetEntry }

/**
 * Milestone 2: the budget lives in the Laravel database (no more localStorage).
 * - CRUD on /api/budget/entries
 * - Totals and per-department numbers for the charts come from /api/budget/summary
 */
@Injectable({ providedIn: 'root' })
export class BudgetService {
  private readonly http = inject(HttpClient);
  private readonly monitoring = inject(MonitoringService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly url = `${API_URL}/budget`;
  private readonly opts = { withCredentials: true };

  // All entries (signals, so the page and charts update by themselves)
  readonly entries = signal<BudgetEntry[]>([]);
  readonly summary = signal<BudgetSummary>(EMPTY_SUMMARY);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Same names as Milestone 1, so the HTML did not have to change
  readonly totalIncome = computed(() => this.summary().totals.income);
  readonly totalExpenses = computed(() => this.summary().totals.expenses);
  readonly balance = computed(() => this.summary().totals.balance);
  readonly byDepartment = computed(() => this.summary().byDepartment);

  /** Loads the entries and the chart numbers from the server. */
  async load(): Promise<void> {
    if (!this.isBrowser) return;
    this.loading.set(true);
    try {
      const [list, summary] = await Promise.all([
        firstValueFrom(this.http.get<{ entries: BudgetEntry[] }>(`${this.url}/entries`, this.opts)),
        firstValueFrom(this.http.get<BudgetSummary>(`${this.url}/summary`, this.opts)),
      ]);
      this.entries.set(list.entries);
      this.summary.set(summary);
      this.error.set(null);
    } catch (e) {
      this.error.set(apiErrorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  async add(entry: Omit<BudgetEntry, 'id'>): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<EntryResponse>(`${this.url}/entries`, entry, this.opts));
      this.entries.update(list => [...list, res.entry]);
      await this.refreshSummary();
      this.monitoring.track('Budget Entry Added', { department: entry.department, type: entry.type });
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async remove(id: number): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.delete<{ message: string }>(`${this.url}/entries/${id}`, this.opts));
      this.entries.update(list => list.filter(e => e.id !== id));
      await this.refreshSummary();
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  /** The server recalculates the totals after every change. */
  private async refreshSummary(): Promise<void> {
    this.summary.set(await firstValueFrom(this.http.get<BudgetSummary>(`${this.url}/summary`, this.opts)));
  }
}
