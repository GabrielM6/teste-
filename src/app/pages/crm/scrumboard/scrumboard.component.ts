import { Component, OnInit } from '@angular/core';
import { map } from 'rxjs/operators';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DatePipe, AsyncPipe, NgFor, NgIf } from '@angular/common';

import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { VexScrollbarComponent } from '@vex/components/vex-scrollbar/vex-scrollbar.component';
import { VexConfigService } from '@vex/config/vex-config.service';

import { stagger80ms } from '@vex/animations/stagger.animation';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';

import { trackById } from '@vex/utils/track-by';
import { Scrumboard } from './interfaces/scrumboard.interface';
import { scrumboards } from '../../../../static-data/scrumboard';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { ScrumboardCardComponent } from './components/scrumboard-card/scrumboard-card.component';
import { DealForm } from './components/deal-form/deal-form.component';
import { DealsFilterComponent } from './components/deals-filter/deals-filter.component';
import { Observable } from 'rxjs';
import { AuthService } from 'src/app/services/authgoogle.service';
import { DealService } from 'src/app/services/deal.service';
import { FormsModule } from '@angular/forms';
import { MatOptionModule } from '@angular/material/core';
import { forkJoin } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { OriginService } from 'src/app/services/origin.service';

@Component({
  selector: 'vex-scrumboard',
  templateUrl: './scrumboard.component.html',
  styleUrls: ['./scrumboard.component.scss'],
  animations: [stagger80ms, fadeInUp400ms],
  standalone: true,
  imports: [

    NgIf, NgFor, AsyncPipe,

    MatDialogModule, MatFormFieldModule, MatSelectModule,

    CdkDropList, CdkDrag,

    VexScrollbarComponent, HeaderComponent, ScrumboardCardComponent, FormsModule, MatOptionModule, MatIconModule, DealsFilterComponent, RouterModule
  ],
  providers: [DatePipe]
})
export class ScrumboardComponent implements OnInit {
  loading = false;
  colors: any[] = []

  pipelines: Array<{ id: number; name: string }> = [];
  selectedPipelineId: number | null = null;

  users: any[] = [];
  selectedUserId: number | null = null;
  origins: any[] = []
  personList: any[] = []

  deals: any[] = [];
  stages: Array<{ id: number; name: string; position: number; deals: any[] }> = [];

  isVerticalLayout$: Observable<boolean> = this.configService.select(cfg => cfg.layout === 'vertical');

  board$ = this.route.paramMap.pipe(
    map(paramMap => paramMap.get('scrumboardId')),
    map(scrumboardId => (scrumboardId != null ? Number.parseInt(scrumboardId) : undefined)),
    map(scrumboardId => scrumboards.find(board => board.id === scrumboardId))
  );

  trackById = trackById;

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private readonly configService: VexConfigService,
    private auth: AuthService,
    private api: DealService,
    private date: DatePipe,
    private originApi: OriginService,
    private router: Router
  ) {}

  ngOnInit() {
    // perfil não é usado no template, então não armazenamos
    this.reload();
    this.getpipelinesList();
    this.api.listUsers().subscribe(v => (this.users = v));
    this.originApi.getOrigins().subscribe(v => {
      this.origins = v.map((o: any) => ({
        ...o, id: Number(o.id)
      }))
    })
    this.api.getPersonList().subscribe(v=> {
      this.personList = v.map((o:any) => ({
        ...o, id: Number(o.id)
      }))
    })
  }

  // Helpers de data usados no template
  fmt1(x?: string | Date) {
    return x ? this.date.transform(x, 'dd/MM/yyyy') ?? '—' : '—';
  }
  fmt2(x?: string | Date) {
    return x ? this.date.transform(x, 'dd/MM/yyyy hh:mm') ?? '—' : '—';
  }

  // Construção das colunas com os cards
  private buildColumns() {
    this.stages.forEach(s => (s as any).deals = []);
    for (const d of this.deals) {
      const col = this.stages.find(s => s.id === d.stage);
      if (col) (col as any).deals.push(d);
    }
  }

  // Abertura de modal de criação/edição
  openModal(pipelineId: number | null) {
    const id = pipelineId ?? this.pipelines[0]?.id;
    if (id == null) return;

    const dialogRef = this.dialog.open(DealForm, {
      width: '800px',
      disableClose: true,
      data: { pipelineId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.saved) {
        this.loadDeals(this.selectedPipelineId || undefined);
      }
    });
  }
  funcOpen = () => this.openModal(this.selectedPipelineId ?? null);

  editDeals(dealId: any) {
    this.router.navigate(['/oportunidade'], { queryParams: { id: dealId } }); 
  }

  reload() {
    this.api.listDeals().subscribe(res => {
      this.deals = res.results ?? res;
    });
  }

  getpipelinesList() {
    this.loading = true;
    this.api.listPipelines().subscribe(res => {
      this.pipelines = res.results ?? res;

      if (!this.pipelines.length) {
        this.selectedPipelineId = null;
        this.clearLastPipelineId();
        this.stages = [];
        this.loading = false;
        return;
      }

      const savedId = this.loadLastPipelineId();
      if (savedId && this.pipelines.some(p => p.id === savedId)) {
        this.selectedPipelineId = savedId;
      } else {
        this.selectedPipelineId = this.pipelines[0].id;
        this.saveLastPipelineId(this.selectedPipelineId);
      }

      this.onPipelineChange(this.selectedPipelineId);
    });
  }

  onPipelineChange(id: number | null) {
    this.loading = true;
    if (id == null) {
      this.stages = [];
      return;
    }
    this.saveLastPipelineId(id);
    this.getStages(id);
    this.loadDeals(id);
  }

  getStages(pipelineId: number) {
    this.api.listStages(pipelineId).subscribe(res => {
      this.stages = (res.results ?? res).map((s: any) => ({ ...s, deals: [] }));
      this.buildColumns();
    });
  }
  private statusColorHex: Record<'red'|'yellow'|'white', string> = {
    red: '#fbd0d0',     // bg-red-100
    yellow: '#fff8be',  // bg-amber-100
    white: '#f4f4f4'
  };

  dealColor(d: any) {
    const key = (d?.color ?? 'white') as 'red'|'yellow'|'white';
    return this.statusColorHex[key] || '#f4f4f4';
  }

  loadDeals(pipelineId?: number) {
    this.loading = true;

    const params: any = { ...this.currentFilters }; // 1. Começa com todos os filtros de texto/data

    // 2. Garante que o ID do pipeline (do dropdown principal) sobrescreva o filtro de pipeline do formulário.
    // Usa 'pipelineId' se veio da chamada (onPipelineChange), ou 'selectedPipelineId' se veio do onApplyFilters
    const finalPipelineId = pipelineId ?? this.selectedPipelineId; 
    if (finalPipelineId != null) params.pipeline_id = finalPipelineId;

    // 3. Garante que o ID do owner (do dropdown principal) sobrescreva o filtro de owner do formulário.
    if (this.selectedUserId != null) params.owner_id = this.selectedUserId;

    forkJoin({
      deals: this.api.listDeals(params),
      status: this.api.getDealStatus(params)
    }).subscribe({
      next: ({ deals, status }) => {
        const list = deals.results ?? deals;
        const statusList = status as Array<{ id: number; color: 'red'|'yellow'|'white'; activity_state?: string; next_due_at?: string }>;

        // Indexa status por id
        const byId = new Map(statusList.map(s => [s.id, s]));

        // Mescla a cor em cada deal
        this.deals = list.map((d: any) => {
          const st = byId.get(d.id);
          return st ? { ...d, color: st.color, activity_state: st.activity_state, next_due_at: st.next_due_at } : d;
        });

        this.buildColumns();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar deals/status:', err);
        // fallback: carrega só deals
        this.api.listDeals(params).subscribe(res2 => {
          this.deals = (res2 as any).results ?? res2;
          this.buildColumns();
          this.loading = false;
        });
      }
    });
  }

  /*
  loadDeals(pipelineId?: number) {
    this.loading = true;
    const params: any = {};
    if (pipelineId != null) params.pipeline_id = pipelineId;
    if (this.selectedUserId != null) params.owner_id = this.selectedUserId;

    this.api.listDeals(params).subscribe(res => {
      this.deals = res.results ?? res;
      this.buildColumns();
      this.loading = false;
    });

  }*/

  // Drag & Drop entre colunas
  onDealDrop(event: CdkDragDrop<any[]>, stage: { id: number; deals: any[] }) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    const moved: any = event.container.data[event.currentIndex];
    const oldStageId = moved.stage;
    const newStageId = stage.id;

    moved.stage = newStageId;

    this.api.moveDeal(moved.id, newStageId).subscribe({
      next: updated => Object.assign(moved, updated),
      error: () => {
        moved.stage = oldStageId;
        transferArrayItem(
          event.container.data,
          event.previousContainer.data,
          event.currentIndex,
          event.previousIndex
        );
      }
    });
  }

  getConnectedStageIds() {
    return this.stages.map(s => 'stage-' + s.id);
  }

  // Filtro por usuário
  onUserChange(id: number | null) {
    this.selectedUserId = id;
    this.loadDeals(this.selectedPipelineId || undefined);
  }


  // Persistência de último pipeline
  private readonly LAST_PIPELINE_KEY = 'lastPipelineId';

  private loadLastPipelineId(): number | null {
    const v = localStorage.getItem(this.LAST_PIPELINE_KEY);
    const n = v !== null ? Number(v) : NaN;
    return Number.isFinite(n) ? n : null;
  }
  private saveLastPipelineId(id: number): void {
    localStorage.setItem(this.LAST_PIPELINE_KEY, String(id));
  }
  private clearLastPipelineId(): void {
    localStorage.removeItem(this.LAST_PIPELINE_KEY);
  }

  showFilter = false; // controle de visibilidade

  toggleFilter() {
    this.showFilter = !this.showFilter;
  }

  private currentFilters: any = {};

  onApplyFilters(f: any) {
    this.currentFilters = { ...f };
    // manter coerência com dropdowns já escolhidos
   // if (this.selectedPipelineId && !f.pipeline_id) this.currentFilters.pipeline_id = this.selectedPipelineId;
    //if (this.selectedUserId && !f.owner_id) this.currentFilters.owner_id = this.selectedUserId;
    this.loadDeals(this.currentFilters.pipeline_id || this.selectedPipelineId || undefined);
  }

  onClearFilters() {
    this.currentFilters = {};
    this.loadDeals(this.selectedPipelineId || undefined);
  }

}
