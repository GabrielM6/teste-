import { Component, OnInit } from '@angular/core';
import { StatusInstanceComponent } from 'src/app/layouts/components/status-instance/status-instance.component';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { UsuariosService, User } from 'src/app/services/usuarios.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'vex-config-usuario',
  standalone: true,
  imports: [FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    MatCheckboxModule,
    MatSnackBarModule, StatusInstanceComponent, RouterModule, MatSelectModule],
  templateUrl: './config-usuario.component.html',
  styleUrl: './config-usuario.component.scss'
})
export class ConfigUsuarioComponent {
  form!: FormGroup;
  avatarFile?: File;
  avatarPreview: string | null = null;   
  meAvatarUrl: string | null = null;
  loading = false

  constructor(private fb: FormBuilder, private profile: UsuariosService, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.loading = true
    this.form = this.fb.group({
      name: [''],
      email: [{ value: ''}], 
      phone: [''],
      cellphone: [''],
      cpf: [''],
      birth_date: [''],
      ddi: ['+55'],
    });

    this.profile.getMe().subscribe((me: any) => {

      this.form.patchValue({
        name:        me.name ?? me.nome ?? '',
        email:       me.email ?? '',
        phone:       me.phone ?? me.telefone ?? '',
        cellphone:   me.cellphone ?? me.celular ?? '',
        cpf:         me.cpf ?? '',
        birth_date:  me.birth_date ?? me.dataNascimento ?? '',
        ddi:         me.ddi ?? '+55',
      });
      this.loading = false

      this.meAvatarUrl = me.avatar ?? null; 
    });
    
  }

  private toast(msg: string) {
  this.snackBar.open(msg, 'OK', {
    duration: 4000,
    verticalPosition: 'top',
    horizontalPosition: 'end',
  });
}

  save() {
    this.loading = true

    let req$

    console.log(this.meAvatarUrl)
    if (this.avatarFile) {
      const fd = new FormData();
      Object.entries(this.form.getRawValue()).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') fd.append(k, String(v));
      });
      fd.append('avatar', this.avatarFile);
      req$ = this.profile.updateMeWithFile(fd)
    } else {
      const dto = this.form.getRawValue();
      req$ = this.profile.updateMe(dto)
    }

    req$.pipe(finalize(() => (this.loading = false))).subscribe({
    next: () => this.toast('Usuário atualizado com sucesso!'),
    error: () => this.toast('Erro ao atualizar usuário.'),
  });
    
  }

  onAvatar(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.avatarFile = input.files[0];
      this.avatarPreview = URL.createObjectURL(this.avatarFile);
    }
  }
}
