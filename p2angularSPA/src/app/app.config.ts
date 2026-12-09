import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { authInterceptor } from './features/auth/auth.interceptor';

import { routes } from './app.routes';
import { OpenMeteoHttpService } from './core/services/open-meteo-http.service';
import { OpenMeteoLocationSearchHttpService } from './core/services/open-meteo-location-search-http.service';
import { OpenMeteoLocationSearchService } from './core/services/open-meteo-location-search.service';
import { OpenMeteoService } from './core/services/open-meteo.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    {
      provide: OpenMeteoLocationSearchService,
      useExisting: OpenMeteoLocationSearchHttpService,
    },
    { provide: OpenMeteoService, useExisting: OpenMeteoHttpService },
  ],
};
