import { ClipboardModule } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OriginService } from 'src/app/services/origin.service';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'vex-criar-origem-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, ClipboardModule, MatIconModule, MatInputModule, MatButtonModule, MatSelectModule, MatSnackBarModule,],
  templateUrl: './origin-form.component.html',
  styleUrl: './origin-form.component.scss'
})
export class OriginFormComponent {

  form: FormGroup
  loading = false

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<OriginFormComponent>,
    private api: OriginService,
    private snack: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: any
  ){
    this.form = this.fb.group({
      id: [{value: data?.origin?.id, disabled: true }],
      nome: [data?.origin?.name || '', Validators.required],
      status: [data?.origin?.active ?? true, Validators.required],
      descricao: [data?.origin?.description || '']
    })
  }


  cancel() {
    this.dialogRef.close();
  }

  onCopied(ok: boolean, label: string) {
    this.snack.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }

  save(){
    this.loading = true
      const formValue = this.form.getRawValue()
      if (this.form.invalid) {
        this.form.markAllAsTouched();
        this.snack.open('Preencha os campos obrigatórios', 'OK', { duration: 2000 });
        return;
      }

      const payload = {
        name: formValue.nome,
        active: formValue.status,
        description: formValue.descricao
      }

      const req$ = this.data?.origin?.id
        ? this.api.updateOrigin(this.data.origin.id, payload)
        : this.api.createOrigin(payload);

      req$
        .pipe(finalize(() => (this.loading = false)))
        .subscribe({
          next: (res) => this.dialogRef.close(res),
          error: (err) => {
            console.error('Erro ao salvar origem:', err);
            this.snack.open('Erro ao salvar origem', 'OK', { duration: 2500 });
          }
        });
  }
}
