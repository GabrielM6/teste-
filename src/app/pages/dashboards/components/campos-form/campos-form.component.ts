import { Component } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';


@Component({
  selector: 'vex-campos-form',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule, MatDialogModule],
  templateUrl: './campos-form.component.html',
  styleUrl: './campos-form.component.scss'
})
export class CamposFormComponent {
  nome = '';
  pertenceA = '';
  tipo = '';

  constructor(
    private dialogRef: MatDialogRef<CamposFormComponent>
  ) {}

  salvar() {
    if (!this.nome || !this.pertenceA || !this.tipo) return;
    this.dialogRef.close({
      nome: this.nome,
      pertenceA: this.pertenceA,
      tipo: this.tipo
    });
  }

  cancelar() {
    this.dialogRef.close(null);
  }

}
