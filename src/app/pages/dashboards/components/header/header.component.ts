import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { VexSecondaryToolbarComponent } from '@vex/components/vex-secondary-toolbar/vex-secondary-toolbar.component';
import { AuthService } from 'src/app/services/authgoogle.service';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'vex-header',
  standalone: true,
  imports: [MatIconModule, FormsModule, VexSecondaryToolbarComponent, MatButtonModule, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  @Input() current!: string
  @Input() botao?: string
  @Input() func?: () => void


  constructor(private auth: AuthService,){}
  searchText: string = '';
  profile: any

  ngOnInit() {
       this.profile = this.auth.getLoggedProfile()
  }

}
