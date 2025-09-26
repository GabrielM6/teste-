import { Component } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'vex-motivos-perdas-form',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule, MatDialogModule],
  templateUrl: './motivos-perdas-form.component.html',
  styleUrl: './motivos-perdas-form.component.scss'
})
export class MotivosPerdasFormComponent {
  motivo = '';
  status = 'Ativo';
  funis: string[] = [];

  allFunis = [
    'Prospecção - Consórcio',
    'Prospecção - Imob',
    'Corporate',
    'Administrativo',
    'Vendas - Consórcio',
    'Vendas - Imob',
    'Real Estate'
  ];

  constructor(
    private dialogRef: MatDialogRef<MotivosPerdasFormComponent>
  ) {}

  salvar() {
    if (!this.motivo) return;
    this.dialogRef.close({
      motivo: this.motivo,
      status: this.status,
      funis: this.funis
    });
  }

  cancelar() {
    this.dialogRef.close(null);
  }

}
