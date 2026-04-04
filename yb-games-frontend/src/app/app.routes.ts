import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout/layout.component';
import { authGuard, managerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/catalog/catalog.component').then(m => m.CatalogComponent),
        title: 'YB Games — Catalogue de Jeux Vidéo'
      },
      {
        path: 'catalog',
        loadComponent: () => import('./features/catalog/catalog.component').then(m => m.CatalogComponent),
        title: 'Catalogue — YB Games'
      },
      {
        path: 'game/:id',
        loadComponent: () => import('./features/game-detail/game-detail.component').then(m => m.GameDetailComponent),
        title: 'Détail du Jeu — YB Games'
      },
      {
        path: 'cart',
        loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent),
        title: 'Panier — YB Games'
      },
      {
        path: 'checkout',
        loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent),
        canActivate: [authGuard],
        title: 'Paiement — YB Games'
      },
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent),
        title: 'Connexion — YB Games'
      },
      {
        path: 'manager',
        loadComponent: () => import('./features/auth/manager-login.component').then(m => m.ManagerLoginComponent),
        title: 'Connexion Manager — YB Games'
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/orders/order-history.component').then(m => m.OrderHistoryComponent),
        canActivate: [authGuard],
        title: 'Mes Commandes — YB Games'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [managerGuard],
        title: 'Dashboard Manager — YB Games'
      }
    ]
  }
];
