import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { OriginService } from 'src/app/services/origin.service';

@Component({
  selector: 'vex-deals-filter',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './deals-filter.component.html',
})
export class DealsFilterComponent implements OnInit {
  @Input() pipelines: Array<{ id:number; name:string }> = [];
  @Input() stages: Array<{ id:number; name:string; pipeline_id?: number }> = [];
  @Input() users: Array<{ id:number; name:string }> = [];
  @Input() showActivityType = false;
  @Input() origins: Array<{id:number; name:string}> = []
  @Input() personList: Array<{id:number; name:string}> = []



  @Output() apply = new EventEmitter<Record<string, any>>();
  @Output() clear = new EventEmitter<void>();

  constructor(private originApi: OriginService, private fb: FormBuilder){}

  //origins: any[] = []

  form = this.fb.group({
    title: [''],
    amount_min: [''],
    amount_max: [''],
    person_id: <any>[''],
    origin_id: <any>[''],
    created_from: [''],
    created_to: [''],

    pipeline_id: <any>[''],
    stage_id: <any>[''],
    owner_id: <any>[''],

    activity_state: [''],
    activity_type: [''],
  });

  activityStates = [
    { value: '',        label: 'Qualquer' },
    { value: 'overdue', label: 'Atrasadas' },
    { value: 'pending', label: 'Pendentes' },
    { value: 'ok',      label: 'Sem abertas (OK)' },
    { value: 'none',    label: 'Sem atividade' },
    { value: 'any',     label: 'Com qualquer atividade' },
  ];

  activityTypes = [
    { value: 'task',    label: 'Tarefa'    },
    { value: 'call',    label: 'Ligação'   },
    { value: 'meeting', label: 'Reunião'   },
    { value: 'email',   label: 'E-mail'    },
    { value: 'whatsapp', label: 'WhatsApp' }
  ];


  ngOnInit(): void {
    /*this.originApi.getOrigins().subscribe(v => {
      this.origins = v.map((o: any) => ({
        ...o, id: Number(o.id)
      }))
    })*/
  }

  onPipelineChange(id: number | null) {
    this.form.patchValue({ stage_id: '' });
  }

  emitApply() {
    const raw = this.form.getRawValue();

    // limpa chaves vazias para querystring enxuta
    const q: Record<string, any> = {};
    Object.entries(raw).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') q[k] = v;
    });

    // normaliza números (amount)
    ['amount_min', 'amount_max'].forEach(k => {
      if (q[k]) q[k] = String(q[k]).replace('.', '').replace(',', '.');
    });

    this.apply.emit(q);
  }

  emitClear() {
    this.form.reset({
      title: '',
      amount_min: '',
      amount_max: '',
      person_id: '',
      origin_id: '',
      created_from: '',
      created_to: '',
      pipeline_id: '',
      stage_id: '',
      owner_id: '',
      activity_state: '',
      activity_type: '',
    });
    this.clear.emit();
  }
}
