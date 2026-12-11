import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { CookieConsentService } from './core/services/cookie-consent.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar />
    <main><router-outlet /></main>

    @if (!consent.consented()) {
      <aside class="cookie-banner" role="dialog" aria-label="Cookie notice">
        <span>🍪 We use a cookie to remember your username and this choice. No tracking.</span>
        <button class="btn btn-primary" (click)="consent.accept()">Got it</button>
      </aside>
    }
    <footer class="footer">© 2026 ChefShop Culinary School &amp; Food Store</footer>
  `,
})
export class AppComponent {
  consent = inject(CookieConsentService);
}