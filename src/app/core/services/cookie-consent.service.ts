import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../api.config';
import { StorageService } from './storage.service';

const CONSENT_COOKIE = 'chefshop_consent';

/** The cookie notice. The cookie is created by the server; Angular only reads it. */
@Injectable({ providedIn: 'root' })
export class CookieConsentService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);

  readonly consented = signal(false);

  /** First thing at startup: the server creates the cookie (value "no") on the first visit. */
  async init(): Promise<void> {
    let fromServer = 'no';
    try {
      const res = await firstValueFrom(this.http.get<{ consent: string }>(`${API_URL}/cookies/init`));
      fromServer = res.consent;
    } catch {
      // API is down: fall back to whatever cookie the browser already has
    }
    this.consented.set((this.storage.getCookie(CONSENT_COOKIE) ?? fromServer) === 'yes');
  }

  async accept(): Promise<void> {
    this.consented.set(true);
    try {
      await firstValueFrom(this.http.post(`${API_URL}/cookies/consent`, {}));
    } catch {
      this.storage.setCookie(CONSENT_COOKIE, 'yes', 365); // fallback when the API is unreachable
    }
  }
}