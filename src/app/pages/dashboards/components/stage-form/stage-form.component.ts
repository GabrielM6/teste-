import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { StageService } from 'src/app/services/stage.service';

@Component({
  selector: 'vex-stage-form',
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
  templateUrl: './stage-form.component.html',
  styleUrl: './stage-form.component.scss'
})
export class StageFormComponent {
  form: FormGroup;

  constructor(
      private fb: FormBuilder,
      private dialogRef: MatDialogRef<StageFormComponent>,
      private stageService: StageService,
      private dialog: MatDialog,
      @Inject(MAT_DIALOG_DATA) public data: any
    ) {
      this.form = this.fb.group({
      nome: [data?.stage?.name || '', Validators.required],
      descricao: [data?.stage?.description || '']
    });
    }

    salvar() {
      if (this.form.valid) {
        const formValue = this.form.value;

        const payload = {
          name: formValue.nome,
          description: formValue.descricao,
        };

        if (this.data?.stage?.id) {
          this.stageService.update(this.data.stage.id, payload).subscribe({
            next: (res) => {
              console.log('Stage atualizado com sucesso:', res);
              this.dialogRef.close(res);
            },
            error: (err) => {
              console.error('Erro ao atualizar stage:', err);
            },
          });
        }  
      }
  }
}
