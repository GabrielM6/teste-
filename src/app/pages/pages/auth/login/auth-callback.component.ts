import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/authgoogle.service';

@Component({
  selector: 'app-auth-callback',
  template: `<p>Carregando...</p>`
})
export class AuthCallbackComponent implements OnInit {

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      const email = params['email'];
      const name = params['name'];
      const picture = params['picture'];

      if (token) {
        this.auth.setToken(token);
        this.auth.profile.set({ email, name, picture });
        console.log('Login bem-sucedido:', { email, name, picture });
        this.router.navigate(['/dashboard']);
      } else {
        console.error('Token não encontrado no callback');
        this.router.navigate(['/login']);
      }
    });
  }
}
