import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/authgoogle.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const perm = this.authService.getUserPerm();

    if (!perm) {
      // Se não estiver logado, manda pro login
      this.router.navigate(['/login']);
      return false;
    }

    if (perm === 'Consultor') {
      // Se for consultor, bloqueia a rota e redireciona
      this.router.navigate(['/dashboard']);
      return false;
    }

    // Se não for consultor (ex: admin), permite o acesso
    return true;
  }
}
