import { Routes } from '@angular/router';
import { authGuard } from './features/auth/auth.guard';

// Each page is lazy loaded so it ships in its own bundle chunk.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'search' },
  {
    path: 'login',
    title: 'Log in | City Weather',
    loadComponent: () => import('./features/auth/components/login').then((m) => m.Login),
  },
  {
    path: 'search',
    title: 'Find a city | City Weather',
    loadComponent: () => import('./features/search/search').then((m) => m.Search),
  },
  {
    path: 'dashboard',
    title: 'Dashboard | City Weather',
    canActivate: [authGuard], //Added as a guard to execute before activating the route
    loadComponent: () => import('./features/home/dashboard').then((m) => m.Dashboard),
  },
  {
    // :id is the GeoLocation id of the city being shown.
    path: 'forecast/:id',
    title: 'Forecast | City Weather',
    canActivate: [authGuard],
    loadComponent: () => import('./features/details/forecast').then((m) => m.Forecast),
  },
  {
    // :id is the GeoLocation id of the city being shown.
    path: 'map/:id',
    title: 'Precipitation map | City Weather',
    canActivate: [authGuard],
    loadComponent: () => import('./features/map/map').then((m) => m.PrecipitationMap),
  },
  {
    path: '**',
    title: 'Page not found | City Weather',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
