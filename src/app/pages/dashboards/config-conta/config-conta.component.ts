import { Component } from '@angular/core';
import { StatusInstanceComponent } from 'src/app/layouts/components/status-instance/status-instance.component';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { NgIf } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterModule } from '@angular/router';
import { QrComponent } from 'src/app/layouts/components/qr/qr.component';
import { FunilFormComponent } from '../components/funil-form/funil-form.component';


@Component({
  selector: 'vex-config-conta',
  standalone: true,
  imports: [FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    NgIf,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    MatCheckboxModule,
    MatSnackBarModule, StatusInstanceComponent, RouterModule],
  templateUrl: './config-conta.component.html',
  styleUrl: './config-conta.component.scss'
})
export class ConfigContaComponent {

  inputType = 'password'
    visible = false
    loginForm: FormGroup
  
    constructor(private fb: FormBuilder, private dialog: MatDialog) {
      this.loginForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required],
      });
    }

  toggleVisibility() {
    if (this.visible) {
      this.inputType = 'password';
      this.visible = false;
    } else {
      this.inputType = 'text';
      this.visible = true;
    }
  }

}
