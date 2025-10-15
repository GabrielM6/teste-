import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterModule } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { QrComponent } from 'src/app/layouts/components/qr/qr.component';
import { StatusInstanceComponent } from 'src/app/layouts/components/status-instance/status-instance.component';
import { MatDialog } from '@angular/material/dialog';
import { FunilFormComponent } from '../components/funil-form/funil-form.component';
import { AuthService } from 'src/app/services/authgoogle.service';
import { VexLayoutService } from '@vex/services/vex-layout.service';


@Component({
  selector: 'vex-configuracoes',
  standalone: true,
  imports: [FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    MatCheckboxModule,
    MatSnackBarModule, StatusInstanceComponent, RouterModule, NgIf],
  templateUrl: './configuracoes.component.html',
  styleUrl: './configuracoes.component.scss'
})
export class ConfiguracoesComponent {

  inputType = 'password'
  visible = false
  loginForm: FormGroup
  perm!: string | null

  constructor(private fb: FormBuilder,private layoutService: VexLayoutService, private dialog: MatDialog, private authService: AuthService) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  openSidenav() {
    this.layoutService.openSidenav();
    this.layoutService.expandSidenav();
  }

  ngOnInit() {this.perm = this.authService.getUserPerm()}

  toggleVisibility() {
    if (this.visible) {
      this.inputType = 'password';
      this.visible = false;
    } else {
      this.inputType = 'text';
      this.visible = true;
    }
  }

  abrirModal() {
    const dialogRef = this.dialog.open(FunilFormComponent, {
      width: '600px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Form salvo:', result);
      }
    });
  }

  

}
