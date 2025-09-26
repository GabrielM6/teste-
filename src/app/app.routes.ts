import { LayoutComponent } from './layouts/layout/layout.component';
import { VexRoutes } from '@vex/interfaces/vex-route.interface';
import { AuthCallbackComponent } from './pages/pages/auth/login/auth-callback.component';
import { AuthGuard } from './guard/auth.guard';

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

  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboards/dashboard-analytics/dashboard-analytics.component')
            .then(m => m.DashboardAnalyticsComponent),
        canActivate: [AuthGuard]

      },
      {
        path: 'leads',
        loadComponent: () => import('./pages/dashboards/leads/leads.component').then(m => m.LeadsComponent),
        canActivate: [AuthGuard]


      },
      {
        path: 'config',
        loadComponent: () => import('./pages/dashboards/configuracoes/configuracoes.component')
          .then(m => m.ConfiguracoesComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'scrumboard',
          loadChildren: () =>import('./pages/apps/scrumboard/scrumboard.routes')
      },
      {
        path: 'funil',
        loadComponent: () => import('./pages/dashboards/funil/funil.component')
          .then(m => m.FunilComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'oportunidade',
        loadComponent: () => import('./pages/dashboards/oportunidade/oportunidade.component')
          .then(m => m.OportunidadeComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/conta',
        loadComponent: () => import('./pages/dashboards/config-conta/config-conta.component')
          .then(m => m.ConfigContaComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/usuario', // editar "me"
        loadComponent: () => import('./pages/dashboards/config-usuario/config-usuario.component')
          .then(m => m.ConfigUsuarioComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/usuarios', // lista
        loadComponent: () => import('./pages/dashboards/usuarios/usuarios.component')
          .then(m => m.UsuariosComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/usuarios/:id/editar', // editar outro usuário
        loadComponent: () => import('./pages/dashboards/config-usuario/config-usuario.component')
          .then(m => m.ConfigUsuarioComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/instancia',
        loadComponent: () => import('./pages/dashboards/config-instancias/config-instancias.component')
          .then(m => m.ConfigInstanciasComponent),
        canActivate: [AuthGuard]
      },
      
      {
        path: 'motivos-perda',
        loadComponent: () => import('./pages/dashboards/motivos-perdas/motivos-perdas.component')
          .then(m => m.MotivosPerdasComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'campos-customizados',
        loadComponent: () => import('./pages/dashboards/campos-customizados/campos-customizados.component')
          .then(m => m.CamposCustomizadosComponent),
        canActivate: [AuthGuard]
      },
    ]
  },
];

