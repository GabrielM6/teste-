import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-funil-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule,
  ],
  templateUrl: './funil-form.component.html',
})
export class FunilFormComponent {
  form: FormGroup;

  tipos = ['Vendas', 'Administrativo', 'Contratos', 'Customer Success', 'Marketing', 'Projetos', 'Pré-vendas', 'Pós-vendas'];
  visibilidades = ['Público', 'Privado', 'Por usuário'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FunilFormComponent>
  ) {
    this.form = this.fb.group({
      nome: ['', Validators.required],
      tipo: ['', Validators.required],
      responsavel: [''],
      visibilidade: ['Público'],
      descricao: [''],
      marcas: [[]],
      mostrarEmpresa: [true],
      mostrarPessoa: [true],
    });
  }

  salvar() {
    if (this.form.valid) {
      console.log(this.form.value);
      this.dialogRef.close(this.form.value);
    }
  }

  cancelar() {
    this.dialogRef.close();
  }
}
