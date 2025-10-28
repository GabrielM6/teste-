import { Component, Input, OnInit, signal, ViewChild } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { scrumboards } from 'src/static-data/scrumboard';
import { DealService } from 'src/app/services/deal.service';
import { AuthService } from 'src/app/services/authgoogle.service';
import { FormGroup } from '@angular/forms';
import { DealForm} from '../scrumboard/components/deal-form/deal-form.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { HistoryService } from 'src/app/services/history.service';
import { DealHistoryComponent } from './components/deal-history/deal-history.component';
import { NotesComponent } from '../scrumboard/components/notes/notes.component';
import { ActivitiesCompactComponent } from './components/activities-compact/activities-compact.component';
import { ActivityFormComponent } from '../activities/components/activity-form/activity-form.component';
import { ActivityRow } from '../activities/interfaces';
import { FormControl } from '@angular/forms';
import { ActivityModel } from 'src/app/services/activities.service';
import { Stage } from '../scrumboard/components/deal-form/interfaces';
import { HistoryKind, DealHistory } from './interfaces';



@Component({
  selector: 'vex-oportunidade',
  standalone: true,
  imports: [HeaderComponent, ActivityFormComponent, MatIconModule, ReactiveFormsModule, CommonModule, FormsModule, MatTooltipModule, DealHistoryComponent, NotesComponent, ActivitiesCompactComponent],
  templateUrl: './deal.component.html',
  styleUrl: './deal.component.scss'
})

export class OportunidadeComponent{

  @ViewChild(DealHistoryComponent) historyView?: DealHistoryComponent;

  modalOpen = false
  dealId!: number 
  deal: any
  button: any

  form!: FormGroup;
  
  stagesSorted: Stage[] = [];
  loading = false


  data = scrumboards
  pipelines: Array<{id:number; name:string}> = [];
  selectedPipeline: any = null;
  stages: Array<{id:number; name:string}> = [];
  selectedStage: any = null
  usersArray: Array<{id:number; name:string}> = [];
  userSelected: any = null
  history: Array<DealHistory> = []


  constructor(private route: ActivatedRoute,private dealApi: DealService, private fb: FormBuilder,
              private dialog: MatDialog, private historyApi: HistoryService
  ) {}


  ngOnInit() {
    this.form = this.fb.group({
      stage_id: [null],
      is_won: [null],
      is_lost: [null],
      closed_at: [null],
    })
    const id = Number(this.route.snapshot.queryParamMap.get('id'));
    if (!Number.isFinite(id)) return;  
    this.dealId = id;
    this.loadDeal(id)
    this.setButtonHistory()

  }

  setButtonHistory(){
    this.button = 'history'
    this.historyView?.refresh();
  }

  setButtonActivities(){
    this.button = 'activities'
  }

  setButtonNotes(){
    this.button = 'notes'
  }

  activeTab: 'history' | 'notes' | 'activities' = 'history';

  setActiveTab(tab: 'history' | 'notes' | 'activities') {
    this.activeTab = tab;

    if (tab === 'history') {
      this.setButtonHistory() 
      this.historyView?.refresh();
    }
    else if (tab === 'notes') {this.setButtonNotes();}
    else {this.setButtonActivities()};
  }

  loadDeal(id: number){
    this.loading = true
    this.dealApi.getDeal(this.dealId).subscribe({
      next: (dealData) => {
        this.deal = dealData;

        this.dealApi.listPipelines().subscribe({
          next: (pipes) => {
            const arr = (pipes as any).results ?? pipes;
            this.pipelines = arr;
            this.selectedPipeline = arr.find((p: any) => Number(p.id) === Number(this.deal!.pipeline)) ?? null;
            this.dealApi.listStages(this.selectedPipeline.id).subscribe({
              next: (stages) => {
                const arr = (stages as any).results ?? stages;
                this.stages = arr
                this.selectedStage = arr.find((p: any) => Number(p.id) === Number(this.deal!.stage)) ?? null;
                this.stagesSorted = [...arr].sort((a: Stage, b: Stage) => (a.position ?? 0) - (b.position ?? 0));
                console.log(this.selectedStage)
                const dealStageId = Number(this.deal.stage) 
                this.form.get('stage_id')!.setValue(dealStageId);
                this.loading = false

                if (this.deal && (this.deal.pipeline === id || this.deal.pipeline_id === id)) {
                  const sid = this.deal.stage?.id ?? this.deal.stage
                  this.form.get('stage_id')!.setValue(sid ?? null);
                } else {
                  const current = this.form.get('stage_id')!.value;
                  const exists = this.stages.some(x => x.id === current);
                  if (!exists) this.form.get('stage_id')!.setValue(null);
                }
              }
            })
          },
        });
        this.historyApi.listHistory(this.dealId).subscribe({
          next: (rows) => {
              const arr = (rows as any).results ?? rows;
              console.log("Dados recebidos da API de Histórico:", arr);
              
              this.history = (arr || []).map((h: any) => ({
                id: String(h.id),
                accountId: h.account_id,
                dealId: h.deal_id,
                userId: h.user_id,
                eventType: h.event_type,
                fromStageId: h.from_stage_id,
                toStageId: h.to_stage_id,
                fieldName: h.field_name,
                beforeData: h.before_data,
                afterData: h.after_data,
                description: h.description,
                source: h.source,
                ip: h.ip,
                userAgent: h.user_agent,
                createdAt: h.created_at
              }));
          },
          error: (err) => {
              console.error("ERRO AO CARREGAR O HISTÓRICO:", err);
          }
      });
    },


    });
  }
  
    selectStage(id: number) {
      this.form.get('stage_id')!.setValue(id);
      this.submit()
    }

    isSelectedStage(id: number): boolean {
      return this.form.get('stage_id')!.value === id;
    }

    get selectedIndex(): number {
      const val = this.form.get('stage_id')!.value;
      return Math.max(0, this.stagesSorted.findIndex(s => s.id === val));
    }

    stagePillClass(i: number): string {
      const sel = this.selectedIndex;
      
      if (i === sel) {
        return 'bg-button border-primary-600 text-white shadow-sm';
      }
      
      if (i < sel) {

        return 'bg-[#ff4e00] border-primary-300 text-primary-800';
      }

      return 'bg-[#c084fc] border-gray-300 text-gray-500';
    }

    submit() {
      const payload = { stage_id: this.form.value.stage_id };
      this.dealApi.patchDeal(this.deal.id, payload as any).subscribe({
        next: (res) => {
          this.deal = { ...this.deal, ...res };
          this.historyView?.refresh();
        }
      });
    }

    Deal_Won_Lost(x: boolean){
      this.loading = true
      const now = new Date()
      const payload = {
        is_won: x,
        is_lost: !x,
        closed_at: now
      }
      this.dealApi.patchDeal(this.deal.id, payload as any).subscribe({
        next: (res) => {
          this.deal = { ...this.deal, ...res }; 
          if (!res?.closed_at && (x || !x)) {
            this.deal.closed_at = payload.closed_at;
          }
          this.loading = false
          this.historyView?.refresh();
        },
        error: () => { this.loading = false; }
      })
    }

    isClosed(): boolean{
      return !!this.deal?.closed_at;
    }

    reopen() {
      this.loading = true
      const payload = { closed_at: null, is_won: false, is_lost: false };
      this.dealApi.patchDeal(this.deal.id, payload as any).subscribe({
        next: (res) => {
          this.deal = { ...this.deal, ...res, closed_at: null, is_won: false, is_lost: false }
          this.loading = false
          this.historyView?.refresh();
        }
      });
    }

  editDeal(deal: any){
        const dialogRef = this.dialog.open(DealForm, {
          width: '800px',
          data: {deal}
        })
    
        dialogRef.afterClosed().subscribe(result => {
          if(result){
            this.loadDeal(result.id)
            this.historyView?.refresh();
          }
        })
  }

  /*
  get oportunidade(){
    for (const board of this.data) {
    for (const column of board.children) {
      const card = column.children.find(c => c.id === this.currentOportunidade);
      if (card) return card;
      }
    }
    return null;
  }



  
  currentOportunidade = 4;
  opportunityCategory = 'Prospecção - Consórcio';
  responsavelAvatar = 'assets/avatar.jpg';

  get currentStepIndex(): number {
    if (!this.deal || !this.stages.length) return -1;
    return this.stages.findIndex(s => Number(s.id) === Number(this.deal.stage));
  }

  get currentStepName(): string {
    const step = this.steps.find(s => s.id === this.oportunidade?.idCol);
    return step ? step.name : '';
  }

  get progressPercentage(): number {
    return (this.currentStepIndex / (this.steps.length - 1)) * 100;
  }
  opp = signal<Opportunity>({
    id: '46939590',
    valorPS: 40000000,
    valorMRR: 0,
    tempoDias: 161,
    dataCriacao: '2025-04-11T10:00:00-03:00',
    previsaoFechamento: null,
    origem: 'ale',
    observacao: '',
    ultimaAtualizacaoISO: '2025-09-16T11:04:04-03:00'
  });*/

  pageSize = signal<number>(10);
  filtro = signal<string>('');
  /*historico = signal<HistoryEntry[]>([
    {
      id: 'h1',
      kind: 'automation_failed',
      title: 'Ação automática falhou',
      subtitle:
        'A ação automática Deletar campos customizados qualificacao e agendamento - Etapas iniciais | Conexão falhou devido ao erro:',
      body: 'Código de erro desconhecido (0)',
      createdAtISO: '2025-09-13T09:18:00-03:00'
    }
  ]);*/

  setPageSize(n: number) {
    this.pageSize.set(n);
  }

  get tempoDiasOportunidade(): number {
    if (!this.deal?.created_at) return 0;
    const dataCriacao = new Date(this.deal.created_at);
    const hoje = new Date();

    const diffMs = hoje.getTime() - dataCriacao.getTime();
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return diffDias;
  }

  createActivity = () => {
    this.modalOpen = true
  }

  private rawById = new Map<number, ActivityModel>();

  private mapActivityToRow = (a: ActivityModel): ActivityRow => ({
    id: Number(a.id),
    subject: a.title ?? '',
    owner: a.user_name,
    comment: a.description ?? '',
    deal: a.deal_title ?? null,
    person: a.person_name ?? null,
    company: '',
    start: a.started_at,
    duration: a.duration ?? null,
    due: a.due_at ?? null,
    finishedAt: a.done_at ?? null,
  });
  
  rowsAll: ActivityRow[] = [];

  onCreated = (created: ActivityModel) => {
    this.modalOpen = false;
    this.rawById.set(created.id, created);
    this.rowsAll = [this.mapActivityToRow(created), ...this.rowsAll];
  };

  onClosedModal = () => { this.modalOpen = false; };

}
