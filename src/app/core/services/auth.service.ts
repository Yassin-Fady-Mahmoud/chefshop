import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessage } from '../api-error';
import { API_URL } from '../api.config';
import { Role, SessionUser, UserPreferences } from '../models/user.model';
import { StorageService } from './storage.service';

const REMEMBER_COOKIE = 'chefshop_remember';

export interface SignupData {
  username: string;
  name: string;
  email: string;
  password: string;
  picture: string;
  cardNumber: string;
  cardHolder: string;
  preferences: UserPreferences;
}

export interface ApiResult {
  ok: boolean;
  message?: string; // success message from the server
  error?: string;   // readable error message
}

interface UserResponse {
  message?: string;
  user: SessionUser;
}

/**
 * Milestone 2: authentication now lives on the Laravel server.
 * - The login token is an HttpOnly cookie set by the server (JavaScript cannot read it).
 * - The "remember my username" cookie is also created by the server; Angular only reads it.
 * - A signal holds the current user so every component (navbar, guards, profile) reacts automatically.
 * - Nothing sensitive is stored in the browser any more.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);

  private _user = signal<SessionUser | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly role = computed<Role | null>(() => this._user()?.role ?? null);

  constructor() {
    // remove the Milestone 1 mock data
    this.storage.removeLocal('chefshop.users');
    this.storage.removeSession('chefshop.session');
    this.applyTheme('light');
  }

  /** Runs once before the app starts: asks the server who is logged in (the cookie is sent automatically). */
  async restoreSession(): Promise<void> {
    try {
      const res = await firstValueFrom(this.http.get<UserResponse>(`${API_URL}/profile`));
      this.setUser(res.user);
    } catch {
      this.clearLocal();
    }
  }

  // ---------- public API ----------
  async signup(data: SignupData): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<UserResponse>(`${API_URL}/register`, data));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async login(username: string, password: string, remember: boolean): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(
        this.http.post<UserResponse>(`${API_URL}/login`, { username, password, remember }),
      );
      this.setUser(res.user);
      // the server sets (or clears) the chefshop_remember cookie in this response
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  logout(): void {
    this.clearLocal(); // the UI updates immediately
    this.http.post(`${API_URL}/logout`, {}).subscribe({ error: () => undefined });
  }

  rememberedUsername(): string {
    return this.storage.getCookie(REMEMBER_COOKIE) ?? '';
  }

  async updateProfile(
    changes: Partial<Pick<SessionUser, 'name' | 'email' | 'picture' | 'preferences'>> & { password?: string },
  ): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.put<UserResponse>(`${API_URL}/profile`, changes));
      this.setUser(res.user);
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  async deleteAccount(): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.delete<{ message: string }>(`${API_URL}/profile`));
      this.clearLocal();
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  /** Asks the server to send the confirmation email again. */
  async resendVerification(): Promise<ApiResult> {
    try {
      const res = await firstValueFrom(this.http.post<{ message: string }>(`${API_URL}/email/resend`, {}));
      return { ok: true, message: res.message };
    } catch (e) {
      return { ok: false, error: apiErrorMessage(e) };
    }
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.applyTheme(theme);
    const current = this._user();
    if (current) void this.updateProfile({ preferences: { ...current.preferences, theme } });
  }

  hasRole(...roles: Role[]): boolean {
    const r = this.role();
    return r !== null && roles.includes(r);
  }

  /** Forget the user in the browser (used on logout and when the server says the session expired). */
  clearLocal(): void {
    this._user.set(null);
    this.applyTheme('light');
  }

  // ---------- internals ----------
  private setUser(user: SessionUser): void {
    this._user.set(user);
    this.applyTheme(user.preferences.theme);
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    document.documentElement.setAttribute('data-theme', theme);
  }
}