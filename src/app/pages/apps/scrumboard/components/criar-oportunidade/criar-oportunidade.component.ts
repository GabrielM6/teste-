import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { DealService } from 'src/app/services/deal.service';
import { finalize } from 'rxjs';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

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
    form!: FormGroup;
    pipelines: Array<{id:number; name:string}> = [];
    stages: Array<{id:number; name:string; pipeline_id:number; position:number}> = [];
    users: any[] = [];
    loading = false;
    editingId?: number
  
    constructor(private fb: FormBuilder, private api: DealService, private dialogRef: MatDialogRef<CriarOportunidadeComponent>,
       @Inject(MAT_DIALOG_DATA) public data: { pipelineId?: number }) {}
  
    ngOnInit(): void {
      this.loading = true

      this.form = this.fb.group({
        title: ['', Validators.required],
        pipeline_id: [this.data?.pipelineId ?? null, Validators.required],
        stage_id: [null, Validators.required],
        owner_id: [null, Validators.required],
        person_name: ['', Validators.required],
        person_cpf: [''],
        phone: [''],
        email: [''],
      }
    );


  
      // Carregar selects
      this.api.listUsers().subscribe(v => this.users = v);
      this.api.listPipelines().subscribe(v => this.pipelines = v);
  
      // Reagir à mudança do funil sem usar (change) no template
      this.form.get('pipeline_id')!.valueChanges.subscribe((id: number | null) => {
        this.onPipelineChange(id ?? 0);

      });

      if (this.data?.pipelineId) {
        this.form.get('pipeline_id')!.setValue(this.data.pipelineId, { emitEvent: true });

      }

      this.loading = false; 

  
      // Se for edição, carregue e faça patch (exemplo)
      if (this.editingId) {
        this.api.getDeal(this.editingId).subscribe(deal => {
          this.form.patchValue({
            title: deal.title,
            pipeline_id: deal.pipeline,
            stage_id: deal.stage,
            owner_id: deal.owner?.id,
            person_name: deal.person?.name || '',
            person_cpf: deal.person?.cpf || '',
            phone: deal.person?.phones?.[0]?.phone || '',
            email: deal.person?.emails?.[0]?.email || '',
          });
        });
      }
      
    }
  
    // Carrega as etapas do funil
    onPipelineChange(pipelineId: number) {
      if (!pipelineId) {
        this.stages = [];
        this.form.get('stage_id')!.setValue(null);
        return;
      }
      this.api.listStages(pipelineId).subscribe(s => {
        this.stages = s;
        // se quiser, resetar stage
        this.form.get('stage_id')!.setValue(null);
      });
    }
  
    // Helper usado no template (sem arrow no HTML)
    pipelineName(pipelineId: number | null | undefined): string {
      if (!pipelineId) return '';
      const p = this.pipelines.find(x => x.id === pipelineId);
      return p ? p.name : '';
    }
  
    submit() {
      if (this.form.invalid) return;
  this.loading = true;

  const payload = {
    title: this.form.value.title,
    pipeline_id: this.form.value.pipeline_id,
    stage_id: this.form.value.stage_id,
    owner_id: this.form.value.owner_id,
    person: {
      name: this.form.value.person_name,
      cpf: this.form.value.person_cpf || undefined,
      lgpd_declaration_accepted: true,
      emails: this.form.value.email ? [{ email: this.form.value.email, is_primary: true }] : [],
      phones: this.form.value.phone ? [{ phone: this.form.value.phone, is_primary: true, is_whatsapp: true }] : [],
    },
  };

  const req$ = this.editingId
    ? this.api.updateDeal(this.editingId, payload as any)
    : this.api.createDeal(payload as any);

  req$.pipe(finalize(() => (this.loading = false))).subscribe({
    next: (deal) => {
      // fecha o modal e devolve algo para o componente pai (opcional)
      this.dialogRef.close({ saved: true, deal });
    },
    error: (err) => {
      console.error(err);
      // aqui você pode mostrar um snackbar/toast, se quiser
    },
  });
    }
    fechar(): void {
    this.dialogRef.close(); // pode enviar algo: this.dialogRef.close({ saved:false })
  }
}
