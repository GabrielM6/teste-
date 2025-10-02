import { Component } from '@angular/core';
import { AuthService } from 'src/app/services/authgoogle.service';

@Component({
  selector: 'vex-user-menu',
  standalone: true,
  imports: [],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.scss'
})
export class UserMenuComponent {

  user: any

  constructor(
    private auth: AuthService
  ) {}

  profile: any
  
  ngOninit(){
    this.user = this.auth.getLoggedProfile()
    
  }
  users = [
    { name: 'Gabriel', role: 'Referência', image: 'assets/user.jpg' },
    { name: 'Maria', role: 'Gestora', image: 'assets/user2.jpg' }
  ];

}
