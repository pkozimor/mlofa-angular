import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadChildren: () => import('./features/home/routes').then(m => m.homeRoutes)
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
