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
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatIconModule } from '@angular/material/icon';
import { finalize } from 'rxjs';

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
    MatSlideToggleModule, ClipboardModule, MatIconModule
  ],
  templateUrl: './stage-form.component.html',
  styleUrl: './stage-form.component.scss'
})
export class StageFormComponent {
  loading = false
  form: FormGroup;

  constructor(
      private fb: FormBuilder,
      private dialogRef: MatDialogRef<StageFormComponent>,
      private stageService: StageService,
      private dialog: MatDialog,
      private snackBar: MatSnackBar,
      @Inject(MAT_DIALOG_DATA) public data: any
    ) {
      this.form = this.fb.group({
        id: [{value: data?.stage.id, disabled: true }],
        nome: [data?.stage?.name || '', Validators.required],
        descricao: [data?.stage?.description || '']
    });
    }

    salvar() {
      if (this.form.valid) {
        this.loading = true
        const formValue = this.form.value;

        const payload = {
          name: formValue.nome,
          description: formValue.descricao,
        };

        if (this.data?.stage?.id) {
          this.stageService.update(this.data.stage.id, payload).pipe(finalize(() => this.loading = false)).subscribe({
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

  onCopied(ok: boolean, label: string) {
    this.snackBar.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }
}
