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
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'vex-criar-oportunidade',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule, MatDialogModule, MatIconModule, ClipboardModule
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
    personId?: number;
    emailId?: number;
    phoneId?: number;
  
    constructor(private fb: FormBuilder, private api: DealService, private dialogRef: MatDialogRef<CriarOportunidadeComponent>,
       @Inject(MAT_DIALOG_DATA) public data: { pipelineId?: number, deal?: any }, private snackBar: MatSnackBar,) {}
  
    ngOnInit(): void {
      this.form = this.fb.group({
        id: [{value: '', disabled: true}],
        title: ['', Validators.required],
        pipeline_id: [this.data?.pipelineId ?? null, Validators.required],
        stage_id: [null, Validators.required],
        owner_id: [null, Validators.required],
        person_name: ['', Validators.required],
        person_cpf: [''],
        phone: [''],
        email: [''],
        amount: [null]
      });

      this.api.listUsers().subscribe(v => this.users = v);
      this.api.listPipelines().subscribe(v => {
        this.pipelines = v;
        // se veio pipelineId pré-definido (novo) ou vamos carregar para edição
        if (this.data?.pipelineId) {
          this.form.get('pipeline_id')!.setValue(this.data.pipelineId, { emitEvent: true });
        }
      });

      // Reagir pipeline → carregar stages
      this.form.get('pipeline_id')!.valueChanges.subscribe((id: number | null) => {
        if (!id) {
          this.stages = [];
          this.form.get('stage_id')!.setValue(null);
          return;
        }
        // Importante: não limpar stage_id aqui à toa; vamos setar após carregar
        this.api.listStages(id).subscribe(s => {
          this.stages = s;

          // Se estamos editando e o deal é desse pipeline, setamos agora
          if (this.data?.deal && (this.data.deal.pipeline === id || this.data.deal.pipeline_id === id)) {
            const sid = this.data.deal.stage?.id ?? this.data.deal.stage; // cobre ambos formatos
            this.form.get('stage_id')!.setValue(sid ?? null);
          } else {
            // apenas se for criação ou troca manual de pipeline
            const current = this.form.get('stage_id')!.value;
            const exists = this.stages.some(x => x.id === current);
            if (!exists) this.form.get('stage_id')!.setValue(null);
          }
        });
      });

      // Caso edição: carrega deal e então define pipeline → stages → stage
      if (this.data?.deal?.id) {
        this.loading = true;
        this.api.getDeal(this.data.deal.id).pipe(
           finalize(() => this.loading = false) // Garante que loading=false em sucesso ou erro
            ).subscribe(deal => {
          const pipelineId = deal.pipeline?.id ?? deal.pipeline;
          const stageId    = deal.stage?.id ?? deal.stage;

          // --- EMAIL ---
          const primaryEmailVal =
            deal.primary_email
            ?? deal.person?.emails?.find((e: any) => e.is_primary)?.email
            ?? deal.person?.emails?.[0]?.email
            ?? '';

          const primaryEmailObj = (deal.person?.emails || []).find((e: any) => e.email === primaryEmailVal);
          this.emailId = primaryEmailObj?.id;

          // --- PHONE ---
          const primaryPhoneVal =
            deal.primary_phone
            ?? deal.person?.phones?.find((p: any) => p.is_primary)?.phone
            ?? deal.person?.phones?.[0]?.phone
            ?? '';

          const primaryPhoneObj = (deal.person?.phones || []).find((p: any) => p.phone === primaryPhoneVal);
          this.phoneId = primaryPhoneObj?.id;

          this.personId = deal.person?.id;

          this.form.patchValue({
            id: deal.id,
            title: deal.title,
            pipeline_id: pipelineId, // dispara valueChanges e carrega stages
            owner_id: deal.owner?.id ?? null,
            person_name: deal.person?.name || '',
            person_cpf: deal.person?.cpf || '',
            phone: primaryPhoneVal || '',
            email: primaryEmailVal || '',
            amount: deal.amount ?? null
          });
          error: () => {
            this.loading = false; // falhou ao buscar a deal
          }

          const trySetStage = () => {
            if (this.stages?.length) {
              const exists = this.stages.some(x => x.id === stageId);
              if (exists) {
                this.form.get('stage_id')!.setValue(stageId)
              };
            }
          };
          trySetStage();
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
        amount: this.form.value.amount,
        person: {
          name: this.form.value.person_name,
          cpf: this.form.value.person_cpf || undefined,
          lgpd_declaration_accepted: true,
          emails: this.form.value.email
            ? [{ id: this.emailId, email: this.form.value.email, is_primary: true }]
            : [],
          phones: this.form.value.phone
            ? [{ id: this.phoneId, phone: this.form.value.phone, is_primary: true, is_whatsapp: true }]
            : [],
        },
      };

      const req$ = this.data.deal?.id
        ? this.api.patchDeal(this.data.deal?.id, payload as any)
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

  onCopied(ok: boolean, label: string) {
    this.snackBar.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }
}
