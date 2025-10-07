import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'vex-create-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './create-user-form.component.html',
  styleUrl: './create-user-form.component.scss'
})
export class CreateUserFormComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateUserFormComponent>);
  private api = inject(UsuariosService);

  loading = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    // só envie esse campo se o backend aceitar; senão remova abaixo no save()
    permission: ['', [Validators.required]]
  });

  close(result?: any) {
    this.dialogRef.close(result);
  }

  save() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;

    // monte o payload conforme seu serializer (se não tiver 'permission', remova)
    const dto: any = {
      name: (this.form.value.name || '').trim(),
      email: (this.form.value.email || '').trim().toLowerCase(),
    };
    if (this.form.value.permission) dto.permission = this.form.value.permission;
    if (!dto.permission) delete dto.permission;

    this.api.create(dto).subscribe({
      next: (created) => {
        this.loading = false;
        this.close(created); // retorna o usuário criado para o caller
      },
      error: (err) => {
        console.error('Erro ao criar usuário', err);
        this.loading = false;
      }
    });
  }

}
