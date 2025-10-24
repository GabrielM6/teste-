import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { OriginService } from 'src/app/services/origin.service';
import { MatDialog } from '@angular/material/dialog';
import { OriginFormComponent } from './components/origin-form/origin-form.component';
import { DisableValidationComponent } from '../../components/disable-validation/disable-validation.component';
import { HeaderComponent } from '../../components/header/header.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'vex-origem',
  standalone: true,
  imports: [CommonModule, MatIconModule, HeaderComponent],
  templateUrl: './origin.component.html',
  styleUrl: './origin.component.scss'
})
export class OriginComponent {

  loading = false
  count = 0;


  constructor( private api: OriginService, private dialog: MatDialog) {}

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
    const dialogRef = this.dialog.open(OriginFormComponent, {
      width: '500px'
    })

    dialogRef.afterClosed().subscribe(result => {
      if(result){
        this.loadOrigins()
      }
    })
  }

  editOrigins(origin: any){
    const dialogRef = this.dialog.open(OriginFormComponent, {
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

