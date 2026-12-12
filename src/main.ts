import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { MonitoringService } from './app/core/monitoring/monitoring.service';

bootstrapApplication(AppComponent, appConfig)
  .then(app => app.injector.get(MonitoringService).start()) // Member 4: LogRocket
  .catch((err) => console.error(err));
