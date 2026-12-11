import { ApplicationConfig, PLATFORM_ID, inject, provideAppInitializer } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { apiInterceptor } from './core/http/api.interceptor';
import { AuthService } from './core/services/auth.service';
import { CookieConsentService } from './core/services/cookie-consent.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideHttpClient(withFetch(), withInterceptors([apiInterceptor])),
    // Browser only: the server-side render has no cookies.
    provideAppInitializer(async () => {
      // inject() only works BEFORE the first await, so get both services first
      const consent = inject(CookieConsentService);
      const auth = inject(AuthService);
      if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

      await consent.init();       // 1) the server creates the cookies on the first visit
      await auth.restoreSession(); // 2) then ask who is logged in
    }),
  ],
};