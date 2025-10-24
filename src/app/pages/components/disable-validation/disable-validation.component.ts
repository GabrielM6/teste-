import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmData {
  title?: string;
  message?: string;
  confirmText?: string; // padrão: "Excluir"
  cancelText?: string;  // padrão: "Cancelar"
  icon?: string;        // ex: "delete", "block"
  color?: 'primary' | 'accent' | 'warn'; // padrão: 'warn'
}

@Component({
  selector: 'vex-disable-validation',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule,],
  templateUrl: './disable-validation.component.html',
  styleUrl: './disable-validation.component.scss'
})
export class DisableValidationComponent {
  constructor(
    private ref: MatDialogRef<DisableValidationComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmData
  ) {}

  close(result: boolean) {
    this.ref.close(result);
  }
}
