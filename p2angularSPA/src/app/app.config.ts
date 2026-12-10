import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { authInterceptor } from './features/auth/auth.interceptor';

import { routes } from './app.routes';
import { OpenMeteoLocationSearchHttpService } from './core/services/open-meteo-location-search-http.service';
import { OpenMeteoLocationSearchService } from './core/services/open-meteo-location-search.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    {
      provide: OpenMeteoLocationSearchService,
      useExisting: OpenMeteoLocationSearchHttpService,
    },
  ],
};
