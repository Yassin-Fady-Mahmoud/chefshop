import { Injectable, Injector, PLATFORM_ID, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type LogRocketType from 'logrocket';
import { AuthService } from '../services/auth.service';
import { LOGROCKET_APP_ID } from './logrocket.config';

// These requests carry passwords or card data, so their bodies are never sent to LogRocket.
const PRIVATE_URLS = ['/login', '/register', '/profile'];

/**
 * Member 4 - Monitoring with LogRocket.
 * - Records sessions, page loads, console errors and network calls to the Laravel API.
 * - Tags each session with the logged-in user (username + role).
 * - Custom events (track) for the dashboard metrics.
 * Runs in the browser only (the server-side render has no window).
 */
@Injectable({ providedIn: 'root' })
export class MonitoringService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);
  private logRocket?: typeof LogRocketType;

  /** Called once from main.ts after the app starts. */
  async start(): Promise<void> {
    if (!this.isBrowser || !LOGROCKET_APP_ID || this.logRocket) return;

    // Loaded only in the browser, and only when monitoring is switched on
    const LogRocket = (await import('logrocket')).default;
    LogRocket.init(LOGROCKET_APP_ID, {
      dom: { inputSanitizer: true }, // hide everything typed into inputs in the recordings
      network: {
        requestSanitizer: request => {
          if (PRIVATE_URLS.some(url => request.url.includes(url))) request.body = undefined;
          return request;
        },
        responseSanitizer: response => {
          if (PRIVATE_URLS.some(url => response.url?.includes(url))) response.body = undefined;
          return response;
        },
      },
    });
    this.logRocket = LogRocket;

    // Every time someone logs in, tag the session with who it is
    effect(
      () => {
        const user = this.auth.user();
        if (user) LogRocket.identify(user.username, { name: user.name, role: user.role });
      },
      { injector: this.injector },
    );
  }

  /** Custom event for the LogRocket metrics, e.g. track('Budget Entry Added'). */
  track(event: string, properties?: Record<string, string | number | boolean>): void {
    this.logRocket?.track(event, properties);
  }
}
