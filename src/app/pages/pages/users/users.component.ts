// src/app/pages/conta/usuarios/usuarios.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UsuariosService, User } from 'src/app/services/users.service';
import { Router } from '@angular/router';
import { CreateUserFormComponent } from '../user-settings/components/create-user-form/create-user-form.component';
import { MatDialog } from '@angular/material/dialog';
import { HeaderComponent } from '../../components/header/header.component';
import { DisableValidationComponent } from '../../components/disable-validation/disable-validation.component';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-conta-usuarios',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatIconModule, MatButtonModule, MatSelectModule, MatInputModule, MatTooltipModule,
    HeaderComponent
],
  templateUrl: './users.component.html'
})
export class UsuariosComponent {
  // filtros
  status: 'active'|'inactive'|'pending' = 'active';
  permission = '';
  team = '';
  name = '';
  email = '';

  // paginação
  page = 1;
  pageSize = 20;
  pageSizeOpts = [20, 50, 100];
  count = 0;

  // dados
  loading = false;
  users: any[] = [];

  private searchTimer: any;

  constructor(private api: UsuariosService, private router: Router, private dialog: MatDialog, private snack: MatSnackBar) {}

  ngOnInit() { this.loadUsers() }

/*
  // debounce simples pros inputs
  onFilterChangeDebounced() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.page = 1; this.fetch(); }, 300);
  }

  changeStatus(s: 'active'|'inactive'|'pending') {
    if (this.status !== s) {
      this.status = s;
      this.page = 1;
    }
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.page = 1;
  }

  nextPage() {
    if (this.page * this.pageSize < this.count) { this.page++; this.fetch(); }
  }

  prevPage() {
    if (this.page > 1) { this.page--; this.fetch(); }
  }*/


  loadUsers(): void {
  this.loading = true;
  this.api.getUsers().subscribe({
    next: (data) => {
      console.log('usuarios GET =>', data); 
      this.users = (data || []).map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        team: u.team,
        permission: u.permission,
        avatar_url: u.avatar, 
        last_login: u.last_login,
      }));
      this.count = this.users.length;
      this.loading = false;
    },
    error: (err) => {
      console.error('Erro ao carregar usuários:', err);
      this.users = [];
      this.count = 0;
      this.loading = false;
      }
    });
  }
  editUsers(userId: number){
    this.router.navigate(['/config/usuarios', userId, 'editar']);

  }

  openAddUser = () => {
    const ref = this.dialog.open(CreateUserFormComponent, {
      width: '800px',
      autoFocus: false,
      restoreFocus: false,
    });

    ref.afterClosed().subscribe(created => {
      if (created) {
        this.loadUsers();
        }
    });
  }
  disableUser(userName: string, userId: any){
    const ref = this.dialog.open(DisableValidationComponent, {
      data: {
      title: 'Excluir funil',
      message: `Tem certeza que deseja desativar o usuario "${userName}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Desativar',
      cancelText: 'Cancelar',
      icon: 'delete',
      color: 'warn'
    }
    })

    ref.afterClosed().subscribe(ok => {
      if(!ok) return

      this.api.deleteUser(userId).pipe(finalize(() => {
        this.loadUsers()
      })).subscribe({
        next: () => {
          this.snack.open('Usuário desativado', 'OK', { duration: 2000 });
        },
        error: (err) => {
          console.error('Erro ao desativar usuário:', err);
          this.snack.open('Falha ao desativar usuário', 'OK', { duration: 3000 });
        }
      })
    })
  }
}
