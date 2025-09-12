import { LayoutComponent } from './layouts/layout/layout.component';
import { VexRoutes } from '@vex/interfaces/vex-route.interface';
import { AuthCallbackComponent } from './pages/pages/auth/login/auth-callback.component';

export const appRoutes: VexRoutes = [
  { // Auth públicas
    path: 'login',
    loadComponent: () => import('./pages/pages/auth/login/login.component').then(m => m.LoginComponent)
  },
  { path: 'auth/callback', component: AuthCallbackComponent },
  {
    path: 'register',
    loadComponent: () => import('./pages/pages/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/pages/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },

  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },

  // Layout + rotas protegidas
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboards/dashboard-analytics/dashboard-analytics.component')
            .then(m => m.DashboardAnalyticsComponent),

      },
      {
        path: 'leads',
        loadComponent: () => import('./pages/dashboards/leads/leads.component').then(m => m.LeadsComponent),

      },
      {
        path: 'config',
        loadComponent: () => import('./pages/dashboards/configuracoes/configuracoes.component')
          .then(m => m.ConfiguracoesComponent),

      },
    ]
  },
];

