import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DealService, DealPayload } from 'src/app/services/deal.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClipboardModule } from '@angular/cdk/clipboard';

@Component({
  selector: 'app-deal-form',
  templateUrl: './deal-form.component.html',
  styleUrls: ['./deal-form.component.scss'],
  standalone: true,
  imports:[CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, ClipboardModule],
})
export class DealFormComponent implements OnInit {
  @Input() visible = false;                   // ← precisa existir
  @Output() close = new EventEmitter<void>(); // ← para fechar do pai
  @Output() saved = new EventEmitter<any>();

  form!: FormGroup;
  pipelines: Array<{id:number; name:string}> = [];
  stages: Array<{id:number; name:string; pipeline_id:number; position:number}> = [];
  users: any[] = [];
  loading = false;
  editingId?: number

  constructor(private fb: FormBuilder, private api: DealService, private snackBar: MatSnackBar,) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', Validators.required],
      pipeline_id: [null, Validators.required],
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

    // Se for edição, carregue e faça patch (exemplo)
    if (this.editingId) {
      this.api.getDeal(this.editingId).subscribe(deal => {
        this.form.patchValue({
          id: [{value: deal.id, disabled: true }],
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

    req$.subscribe({
      next: () => this.loading = false,
      error: () => this.loading = false,
    });
  }

  onCopied(ok: boolean, label: string) {
    this.snackBar.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }
}
