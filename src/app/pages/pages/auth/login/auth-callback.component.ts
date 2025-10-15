// auth-callback.component.ts (exemplo)
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/authgoogle.service';


@Component({ standalone: true, template: '' })

export class AuthCallbackComponent {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
  this.route.queryParams.subscribe(params => {
    const accessToken  = params['access'];   // era access_token
    const refreshToken = params['refresh'];  // era refresh_token
    const email        = params['email'];
    const name         = params['nome'];     // backend envia 'nome'
    const picture      = params['picture'];
    const usuario_id   = params['usuario_id'];
    const perm         = params['perm']

    if (accessToken && refreshToken && email) {
      this.authService.setAuthTokensAndProfile(
        { access: accessToken, refresh: refreshToken },
        { email, name, picture, usuario_id, perm }
      );
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    } else {
      console.error('Dados de autenticação incompletos ou inválidos.', params);
      this.router.navigate(['/login'], { queryParams: { error: 'login_failed' }, replaceUrl: true });
    }
  });
}

}
