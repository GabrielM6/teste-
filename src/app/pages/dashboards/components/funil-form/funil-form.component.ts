import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { PipelineService } from 'src/app/services/pipeline.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Inject } from '@angular/core';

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
  pipelines: any[] = []

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FunilFormComponent>,
    private pipelineService: PipelineService,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.form = this.fb.group({
    nome: [data?.pipeline?.name || '', Validators.required],
    tipo: [data?.pipeline?.type || '', Validators.required],
    visibilidade: [this.visibilidadeReverseMap[data?.pipeline?.visibility] || 'Público'],
    descricao: [data?.pipeline?.description || '']
  });
  }

  visibilidadeMap: { [key: string]: number } = {
    'Público': 0,
    'Privado': 1,
    'Por usuário': 2,
  };

  visibilidadeReverseMap: { [key: number]: string } = {
    0: 'Público',
    1: 'Privado',
    2: 'Por usuário',
  };

  salvar() {
    if (this.form.valid) {
    const formValue = this.form.value;

    const payload = {
      name: formValue.nome,
      type: formValue.tipo,
      description: formValue.descricao,
      visibility: this.visibilidadeMap[formValue.visibilidade] ?? 0,
    };

    if (this.data?.pipeline?.id) {
      this.pipelineService.updatePipeline(this.data.pipeline.id, payload).subscribe({
        next: (res) => {
          console.log('Pipeline atualizado com sucesso:', res);
          this.dialogRef.close(res);
        },
        error: (err) => {
          console.error('Erro ao atualizar pipeline:', err);
        },
      });
    } else {
      this.pipelineService.createPipeline(payload).subscribe({
        next: (res) => {
          console.log('Pipeline criado com sucesso:', res);
          this.dialogRef.close(res);
        },
        error: (err) => {
          console.error('Erro ao criar pipeline:', err);
        },
      });
  }
  }
  }

  cancelar() {
    this.dialogRef.close();
  }


}
