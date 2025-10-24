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
  templateUrl: './loss-reasons-form.component.html',
})
export class MotivosPerdasFormComponent {
  reason = '';
  status = 'Ativo';
  funnels: string[] = [];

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

  save() {
    if (!this.reason) return;
    this.dialogRef.close({
      reason: this.reason,
      status: this.status,
      funnels: this.funnels
    });
  }

  cancel() {
    this.dialogRef.close(null);
  }

}
