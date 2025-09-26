import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/authgoogle.service';

@Component({
  selector: 'vex-root',
  templateUrl: './app.component.html',
  standalone: true,
  imports: [RouterOutlet]
})
export class AppComponent {

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.auth.loadUserProfile(); 
  }

}
