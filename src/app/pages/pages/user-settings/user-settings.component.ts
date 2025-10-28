import { Component, OnInit } from '@angular/core';
import { StatusInstanceComponent } from 'src/app/pages/pages/instance-settings/components/status-instance/status-instance.component';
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
import { UsuariosService, User } from 'src/app/services/users.service';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { CreateUserFormComponent } from './components/create-user-form/create-user-form.component';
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
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss'
})
export class ConfigUsuarioComponent {
  form!: FormGroup;
  avatarFile?: File;
  avatarPreview: string | null = null;
  meAvatarUrl: string | null = null;
  loading = false;

  cacheKey = Date.now();
  get cacheQS() { return this.meAvatarUrl ? `?v=${this.cacheKey}` : ''; }

  // se estiver editando outro usuário, esse id vem da rota
  private editingUserId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private profile: UsuariosService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loading = true;

    this.form = this.fb.group({
      name: [''],
      email: [{ value: '' }],
      phone: [''],
      cellphone: [''],
      cpf: [''],
      birth_date: [''],
      ddi: ['+55'],
    });

    // pega :id da rota (se houver)
    const idParam = this.route.snapshot.paramMap.get('id');
    this.editingUserId = idParam ? Number(idParam) : null;

    const obs = this.editingUserId
      ? this.profile.getUser(this.editingUserId)
      : this.profile.getMe();

    obs.subscribe((me: any) => {
      this.form.patchValue({
        name:        me.name ?? me.nome ?? '',
        email:       me.email ?? '',
        phone:       me.phone ?? me.telefone ?? '',
        cellphone:   me.cellphone ?? me.celular ?? '',
        cpf:         me.cpf ?? '',
        birth_date:  me.birth_date ?? me.dataNascimento ?? '',
        ddi:         me.ddi ?? '+55',
      });
      this.meAvatarUrl = me.avatar ?? me.avatar_url ?? null;
      this.loading = false;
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
    this.loading = true;

    const dto = this.form.getRawValue();

    if (this.avatarFile) {
      const fd = new FormData();

      if (this.editingUserId != null) {
        fd.append('id', String(this.editingUserId));
      }

      Object.entries(dto).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') {
          fd.append(k, String(v));
        }
      });

      // IMPORTANTE: a key do arquivo precisa ser 'avatar_file'
      fd.append('avatar_file', this.avatarFile);

      const req$ = this.editingUserId
        ? this.profile.updateUserWithFile(this.editingUserId, fd)
        : this.profile.updateMeWithFile(fd);
    

      req$.pipe(finalize(() => (this.loading = false))).subscribe({
        next: (user) => {
          this.meAvatarUrl = user.avatar ?? null; // URL S3 retornada pelo backend
          this.toast('Usuário atualizado com sucesso!');
          // opcional: limpar preview após salvar
          // this.avatarPreview = null; this.avatarFile = undefined;
        },
        error: () => this.toast('Erro ao atualizar usuário.'),
      });
      return;
  }

    const req$ = this.editingUserId
      ? this.profile.updateUser(this.editingUserId, dto)
      : this.profile.updateMe(dto);

    req$.pipe(finalize(() => (this.loading = false))).subscribe({
      next: () => this.toast('Usuário atualizado com sucesso!'),
      error: () => this.toast('Erro ao atualizar usuário.'),
    });
  }

  onAvatar(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input.files && input.files.length) {
      // guarde o arquivo
      this.avatarFile = input.files[0];

      // gere preview local
      if (this.avatarPreview) URL.revokeObjectURL(this.avatarPreview);
      this.avatarPreview = URL.createObjectURL(this.avatarFile);
    }
  }

}
