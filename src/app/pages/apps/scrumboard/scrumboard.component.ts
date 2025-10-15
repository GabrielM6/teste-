import { Component, OnInit, TemplateRef } from '@angular/core';
import { ScrumboardList } from './interfaces/scrumboard-list.interface';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { ScrumboardCard } from './interfaces/scrumboard-card.interface';
import { trackById } from '@vex/utils/track-by';
import {
  scrumboards,
  scrumboardUsers
} from '../../../../static-data/scrumboard';
import { MatDialog } from '@angular/material/dialog';
import { ScrumboardDialogComponent } from './components/scrumboard-dialog/scrumboard-dialog.component';
import { filter, map } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { Scrumboard } from './interfaces/scrumboard.interface';
import { VexPopoverService } from '@vex/components/vex-popover/vex-popover.service';
import {
  FormControl,
  FormGroup,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { stagger80ms } from '@vex/animations/stagger.animation';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { VexConfigService } from '@vex/config/vex-config.service';
import { Observable } from 'rxjs';
import { VexDateFormatTokensPipe } from '@vex/pipes/vex-date-format-tokens/vex-date-format-tokens.pipe';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { VexScrollbarComponent } from '@vex/components/vex-scrollbar/vex-scrollbar.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { VexSecondaryToolbarComponent } from '@vex/components/vex-secondary-toolbar/vex-secondary-toolbar.component';
import { AsyncPipe, DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { ScrumboardCardComponent } from './components/scrumboard-card/scrumboard-card.component';
import { AuthService } from 'src/app/services/authgoogle.service';
import { HeaderComponent } from '../../dashboards/components/header/header.component';
import { RouterLink } from '@angular/router';
import { CriarOportunidadeComponent } from './components/criar-oportunidade/criar-oportunidade.component';
import { DealService } from 'src/app/services/deal.service';
import { DealFormComponent } from '../../dashboards/components/deal-form/deal-form.component';

@Component({
  selector: 'vex-scrumboard',
  templateUrl: './scrumboard.component.html',
  styleUrls: ['./scrumboard.component.scss'],
  animations: [stagger80ms, fadeInUp400ms],
  standalone: true,
  imports: [
    NgIf,
    MatButtonModule,
    MatIconModule,
    NgFor,
    MatTooltipModule,
    CdkDropList,
    CdkDrag,
    VexScrollbarComponent,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    AsyncPipe, FormsModule, MatSelectModule, ScrumboardCardComponent,HeaderComponent, RouterLink,
  ],
  providers: [DatePipe]
})
export class ScrumboardComponent implements OnInit {



  selectedUserId: number | null = null;


  showDealModal = false;
  editingId?: number;
  deals: any[] = [];
  stages: Array<{ id:number; name:string; position:number; deals:any[] }> = [];

  private buildColumns() {
  // zera colunas
  this.stages.forEach(s => (s as any).deals = []);
  // distribui
  for (const d of this.deals) {
    const col = this.stages.find(s => s.id === d.stage);
    if (col) (col as any).deals.push(d);
  }
}

  static nextId = 100;

  searchText: string = '';

  pipelines: Array<{ id:number; name:string }> = [];
  selectedPipelineId: number | null = null;

  users: any[] = [];
  selectedUser = this.users[0];

  user = this.users[0];

  board$ = this.route.paramMap.pipe(
    map((paramMap) => paramMap.get('scrumboardId')),
    map((scrumboardId) =>
      scrumboardId != null ? Number.parseInt(scrumboardId) : undefined
    ),
    map((scrumboardId) =>
      scrumboards.find((board) => board.id === scrumboardId)
    )
  );

  addCardCtrl = new UntypedFormControl();
  addCardForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });
  addListCtrl = new UntypedFormControl();

  isVerticalLayout$: Observable<boolean> = this.configService.select(
    (config) => config.layout === 'vertical'
  );

  trackById = trackById;

  scrumboardUsers = scrumboardUsers;

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private popover: VexPopoverService,
    private readonly configService: VexConfigService,
    private auth: AuthService,
    private api: DealService,
    private date: DatePipe
  ) {}

    fmt1(x?: string | Date) {
    return x ? this.date.transform(x, 'dd/MM/yyyy') ?? '—' : '—';
  }

    fmt2(x?: string | Date) {
      return x ? this.date.transform(x, 'dd/MM/yyyy hh:mm') ?? '—' : '—';
    }
  loading = false
  profile: any

  ngOnInit() {
    this.profile = this.auth.getLoggedProfile()
    this.reload();
    this.getpipelinesList();
    this.api.listUsers().subscribe(v => this.users = v);

  }

  open(board: Scrumboard, list: ScrumboardList, card: ScrumboardCard) {
    this.addCardForm.reset();

    this.dialog
      .open(ScrumboardDialogComponent, {
        data: { card, list, board },
        width: '700px',
        maxWidth: '100%',
        disableClose: false
      })
      .beforeClosed()
      .pipe(filter<ScrumboardCard>(Boolean))
      .subscribe((value) => {
        this.loading = false
        const index = list.children.findIndex((child) => child.id === card.id);
        if (index > -1) {
          list.children[index] = value;
        }
      });
  }

  drop(event: CdkDragDrop<ScrumboardCard[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  dropList(event: CdkDragDrop<ScrumboardList[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  getConnectedList(board: Scrumboard) {
    return board.children.map((x) => `${x.id}`);
  }

  openAddCard(
    list: ScrumboardList,
    content: TemplateRef<any>,
    origin: HTMLElement
  ) {
    this.popover.open({
      content,
      origin,
      position: [
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'bottom'
        },
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'top'
        }
      ]
    });
  }

  openAddList(
    board: Scrumboard,
    content: TemplateRef<any>,
    origin: HTMLElement
  ) {
    this.popover.open({
      content,
      origin,
      position: [
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'top'
        },
        {
          originX: 'center',
          originY: 'bottom',
          overlayX: 'center',
          overlayY: 'top'
        }
      ]
    });
  }

  createCard(list: ScrumboardList, close: () => void) {
    if (this.addCardForm.invalid) {
      return;
    }

    const form = this.addCardForm.getRawValue();

    list.children.push({
      id: ScrumboardComponent.nextId++,
      title: form.title
    });

    close();

    this.addCardForm.reset();
  }

  createList(board: Scrumboard, close: () => void) {
    if (!this.addListCtrl.value) {
      return;
    }

    board.children.push({
      id: ScrumboardComponent.nextId++,
      label: this.addListCtrl.value,
      children: []
    });

    close();

    this.addListCtrl.setValue(null);
  }

  toggleStar(board: Scrumboard) {
    board.starred = !board.starred;
  }
  abrirModal(pipelineId: number | null) {
    const id = pipelineId ?? this.pipelines[0]?.id;
    if (id == null) return;

    const dialogRef = this.dialog.open(CriarOportunidadeComponent, {
      width: '800px',
      disableClose: true,
      data: { pipelineId}
    });

    dialogRef.afterClosed().subscribe(result => {
      // result vem do dialog: this.dialogRef.close({ saved: true, deal })
      if (result?.saved) {
        // opção simples: busca no backend e reconstrói as colunas
        this.loadDeals(this.selectedPipelineId || undefined);

        // ---- OPCIONAL: inserir otimista sem bater no backend ----
        // const newDeal = result.deal;
        // const dealPipelineId = newDeal?.pipeline?.id ?? newDeal?.pipeline;
        // if (dealPipelineId === this.selectedPipelineId) {
        //   this.deals = [newDeal, ...this.deals];
        //   this.buildColumns();
        // } else {
        //   // Se o usuário criou em outro funil, você pode trocar pra ele:
        //   // this.selectedPipelineId = dealPipelineId;
        //   // this.onPipelineChange(dealPipelineId);
        // }
      }
  });


  }

  openCreate = () => {
    this.editingId = undefined;
    this.showDealModal = true;
  }

  openEdit(dealId: number) {
    this.editingId = dealId;
    this.showDealModal = true;
  }

  onSaved(deal: any) {
    this.reload();
  }

  reload() {
    this.api.listDeals().subscribe(res => {
      this.deals = res.results ?? res;
    });
  }

  getDealsList(){
    this.api.listDeals().subscribe(res => {
      const deals = res.results ?? res; 
      this.deals = deals;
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

      // 👇 tenta restaurar o último escolhido
      const savedId = this.loadLastPipelineId();
      if (savedId && this.pipelines.some(p => p.id === savedId)) {
        this.selectedPipelineId = savedId;
      } else {
        // 👇 fallback padrão (como já fazia)
        this.selectedPipelineId = this.pipelines[0].id;
        this.saveLastPipelineId(this.selectedPipelineId);
      }

      this.onPipelineChange(this.selectedPipelineId);
    });

  }

  onPipelineChange(id: number | null) {
    this.loading = true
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
      this.buildColumns()
    });
  }

  loadDeals(pipelineId?: number) {
    this.loading = true
    const params: any = {};
    if (pipelineId != null) params.pipeline_id = pipelineId;
    if (this.selectedUserId != null) params.owner_id = this.selectedUserId;

    this.api.listDeals(params).subscribe(res => {
      this.deals = res.results ?? res;
      this.buildColumns();
      this.loading = false
    });
  }

  onDealDrop(event: CdkDragDrop<any[]>, stage: { id:number; deals:any[] }) {
    if (event.previousContainer === event.container) {
      // reordenação dentro da mesma coluna (se quiser persistir uma "ordem", precisaria ter campo position na Deal)
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

  // move visualmente
  transferArrayItem(
    event.previousContainer.data,
    event.container.data,
    event.previousIndex,
    event.currentIndex
  );

  // deal recém-movida
  const moved: any = event.container.data[event.currentIndex];
  const oldStageId = moved.stage;
  const newStageId = stage.id;

  // otimista: atualiza localmente o stage
  moved.stage = newStageId;

  // chama backend para confirmar
  this.api.moveDeal(moved.id, newStageId).subscribe({
    next: updated => {
      // se quiser atualizar outros campos retornados (ex.: pipeline), faça:
      Object.assign(moved, updated);
    },
    error: () => {
      // rollback visual se falhar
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

  getStageDeals(stageId: number) {
    return this.deals.filter(d => d.stage === stageId);
  }

  getConnectedStageIds() {
    return this.stages.map(s => 'stage-' + s.id);
  }

  funcAbrir = () => this.abrirModal(this.selectedPipelineId ?? null);

  editarDeals(deal: any){
    const dialogRef = this.dialog.open(CriarOportunidadeComponent,{width: "800px", data: {deal}})

    dialogRef.afterClosed().subscribe(result => {
        if (result?.saved) {
          this.loadDeals(this.selectedPipelineId || undefined);
          };
        })
    }
  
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

  onUserChange(id: number | null) {
    this.selectedUserId = id;
    this.loadDeals(this.selectedPipelineId || undefined);
  }


}
