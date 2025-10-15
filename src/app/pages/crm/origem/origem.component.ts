import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { OrigemService } from 'src/app/services/origem.service';
import { MatDialog } from '@angular/material/dialog';
import { CriarOrigemFormComponent } from '../components/criar-origem-form/criar-origem-form.component';
import { DisableValidationComponent } from '../../dashboards/components/disable-validation/disable-validation.component';
import { HeaderComponent } from '../../dashboards/components/header/header.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'vex-origem',
  standalone: true,
  imports: [CommonModule, MatIconModule, HeaderComponent],
  templateUrl: './origem.component.html',
  styleUrl: './origem.component.scss'
})
export class OrigemComponent {

  loading = false
  count = 0;


  constructor( private api: OrigemService, private dialog: MatDialog) {}

  origins: any[] = []

  ngOnInit() {this.loadOrigins()}

  loadOrigins() {
    this.loading = true

    this.api.getOrigins().pipe(finalize(() => this.loading = false)).subscribe({
      next: (data) => {
        this.origins = (data || []).map((o: any) => ({
          id: o.id,
          name: o.name,
          description: o.description,
          active: o.active
        }));
        this.count = this.origins.length;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar origens:', err);
        this.origins = [];
        this.count = 0;
        this.loading = false;
        }
    });
  }

  createOrigin = () => {
    const dialogRef = this.dialog.open(CriarOrigemFormComponent, {
      width: '500px'
    })

    dialogRef.afterClosed().subscribe(result => {
      if(result){
        this.loadOrigins()
      }
    })
  }

  editOrigins(origin: any){
    const dialogRef = this.dialog.open(CriarOrigemFormComponent, {
      width: '500px',
      data: {origin}
    })

    dialogRef.afterClosed().subscribe(result => {
      if(result){
        this.loadOrigins()
      }
    })
  }

  deleteOrigin(originId: number, originName: string){
    const ref = this.dialog.open(DisableValidationComponent, {
      data: {
        title: 'Excluir origem',
        message: `Tem certeza que deseja excluir a origem "${originName}"? Esta ação não pode ser desfeita.`,
        confirmText: 'Excluir',
        cancelText: 'Cancelar',
        icon: 'delete',
        color: 'warn'
      }
    })

    ref.afterClosed().subscribe(ok => {
      if(!ok) return

      this.loading = true
      this.api.deleteOrigin(originId).subscribe(() => {
        this.loadOrigins()
      })
    })

  }
}

