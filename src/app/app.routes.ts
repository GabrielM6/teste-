import { LayoutComponent } from './layouts/layout/layout.component';
import { VexRoutes } from '@vex/interfaces/vex-route.interface';
import { AuthCallbackComponent } from './pages/pages/auth/login/auth-callback.component';
import { AuthGuard } from './guard/auth.guard';
import { RoleGuard } from './guard/role.guard';

export const appRoutes: VexRoutes = [
  { // Auth públicas
    path: 'login',
    loadComponent: () => import('./pages/pages/auth/login/login.component').then(m => m.LoginComponent)
  },
  { path: 'auth/callback', component: AuthCallbackComponent },
  //{
    //path: 'register',
    //loadComponent: () => import('./pages/pages/auth/register/register.component').then(m => m.RegisterComponent)
  //},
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
        loadComponent: () => import('./pages/dashboards/leads/status.component').then(m => m.LeadsComponent),
        canActivate: [AuthGuard]


      },
      {
        path: 'config',
        loadComponent: () => import('./pages/pages/settings/settings.component')
          .then(m => m.ConfiguracoesComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'scrumboard',
        loadChildren: () => import('./pages/crm/scrumboard/scrumboard.routes')
          .then(m => m.default),
      },
      {
        path: 'funil',
        loadComponent: () => import('./pages/crm/funnel/funnel.component')
          .then(m => m.FunilComponent),
        canActivate: [AuthGuard, RoleGuard]
      },
      {
        path: 'oportunidade',
        loadComponent: () => import('./pages/crm/deal/deal.component')
          .then(m => m.OportunidadeComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/conta',
        loadComponent: () => import('./pages/pages/account-settings/account-settings.component')
          .then(m => m.ConfigContaComponent),
        canActivate: [AuthGuard, RoleGuard]
      },
      {
        path: 'config/usuario',
        loadComponent: () => import('./pages/pages/user-settings/user-settings.component')
          .then(m => m.ConfigUsuarioComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/usuarios',
        loadComponent: () => import('./pages/pages/users/users.component')
          .then(m => m.UsuariosComponent),
        canActivate: [AuthGuard, RoleGuard]
      },
      {
        path: 'config/usuarios/:id/editar',
        loadComponent: () => import('./pages/pages/user-settings/user-settings.component')
          .then(m => m.ConfigUsuarioComponent),
        canActivate: [AuthGuard, RoleGuard]
      },
      {
        path: 'config/instancia',
        loadComponent: () => import('./pages/pages/instance-settings/instance-settings.component')
          .then(m => m.ConfigInstanciasComponent),
        canActivate: [AuthGuard]
      },
      
      {
        path: 'motivos-perda',
        loadComponent: () => import('./pages/crm/loss-reasons/motivos-perdas.component')
          .then(m => m.MotivosPerdasComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'campos-customizados',
        loadComponent: () => import('./pages/crm/custom-fields/custom-fields.component')
          .then(m => m.CamposCustomizadosComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'config/origem',
        loadComponent: () => import('./pages/crm/origin/origin.component')
          .then(m => m.OriginComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'atividades',
        loadComponent: () => import('./pages/crm/activities/activities.component')
          .then(m => m.ActivitiesListComponent),
        canActivate: [AuthGuard]
      },
    ]
  },
];

