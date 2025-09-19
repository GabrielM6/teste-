import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'vex-criar-oportunidade',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule, MatDialogModule
  ],
  templateUrl: './criar-oportunidade.component.html',
  styleUrls: ['./criar-oportunidade.component.scss']
})
export class CriarOportunidadeComponent {
  form: FormGroup;

  funis = ['Prospecção - Consórcio', 'Prospecção - Imóveis'];
  etapas = ['Elaborar Proposta', 'Agendamento', 'Fechado'];
  donos = ['Gabriel Moreno Jácome', 'Arthur Souza'];
  origens = ['Indicação', 'Site', 'Feira de negócios'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CriarOportunidadeComponent>
  ) {
    this.form = this.fb.group({
      titulo: ['', Validators.required],
      funil: ['', Validators.required],
      etapa: ['', Validators.required],
      dono: ['', Validators.required],
      origem: [''],
      nome: ['', Validators.required],
      cpf: [''],
      telefone: ['', Validators.required],
      email: ['']
    });
  }

  salvar() {
    if (this.form.valid) {
      console.log('Oportunidade criada:', this.form.value);
      this.dialogRef.close(this.form.value);
    }
  }

  fechar() {
    this.dialogRef.close();
  }
}
