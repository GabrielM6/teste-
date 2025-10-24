import { Component, OnInit, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule, MatLabel, MatHint } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HeaderComponent } from '../../components/header/header.component';
import { ActivitiesService, ActivityModel } from 'src/app/services/activities.service';
import { ActivityFormComponent } from './components/activity-form/activity-form.component';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { WidgetTableComponent } from '../../dashboards/leads/components/widget-table/widget-table.component';
import { MatOptionModule } from '@angular/material/core';


// Tabela
export interface ActivityRow {
  id: number;
  subject: string;
  owner: string;
  comment?: string;
  deal?: string | number | null;
  person?: string | null;
  company?: string;
  start?: string;
  duration?: string | null;
  due?: string | null;
  finishedAt?: string | null;
}

@Component({
  selector: 'app-activities-list',
  standalone: true,
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatMenuModule,
    MatCheckboxModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    HeaderComponent,
    ActivityFormComponent,
    WidgetTableComponent,
    DatePipe, MatOptionModule
  ],
})
export class ActivitiesListComponent implements OnInit {

  // Configurações da Paginação para o WidgetTable
  @Input() pageSize = 20;
  pageSizeOptions: number[] = [10, 20, 50, 100];

  statusFilterCtrl = new FormControl('all', { nonNullable: true });

  @Input() dealId?: number;

  loading = false;
  error: string | null = null;

  rowsAll: ActivityRow[] = [];
  rowsFiltered: ActivityRow[] = [];

  // Estado do modal e da edição
  modalOpen = false;
  isEditing = false;
  editingId?: number;
  editingInitial?: {
    subject: string;
    description?: string;
    date: string;
    time: string;
    duration: number;
    typeId?: string;
    ownerId?: string;
    reminder?: string;
    dealId?: string;
    companyId?: string;
    personId?: string;
    attendeesIds: string[];
  };

  private rawById = new Map<number, ActivityModel>();

  constructor(private api: ActivitiesService) {}

  rowClass = (row: ActivityRow): string | string[] | { [klass: string]: boolean } => {
    if (this.isDone(row)) return 'bg-green-50';
    if (this.isOverdue(row)) return 'bg-rose-50';
    return 'bg-white hover:bg-gray-50';
  };

  ngOnInit(): void {
    this.load();
    // A filtragem de texto (Pesquisar) é feita pelo WidgetTable.
    // Aqui, apenas aplicamos o filtro de status quando ele muda.
    this.statusFilterCtrl.valueChanges.subscribe(() => this.applyFiltering());
  }

  // === API ===
  load(status?: string) {
    this.loading = true;
    this.error = null;

    this.api.getActivities(status).subscribe({
      next: (list) => {
        this.rawById.clear();
        list.forEach(a => this.rawById.set(a.id, a));

        this.rowsAll = list.map(this.mapActivityToRow);
        this.applyFiltering(); // Aplica o filtro inicial de status
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.detail || 'Erro ao carregar atividades.';
        this.loading = false;
      },
    });
  }

  // Backend -> Row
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

  // === Filtro local (aplica apenas o filtro de status) ===
  // O WidgetTable fará o filtro de texto sobre o resultado deste método.
  applyFiltering(): void {
    const statusFilter = this.statusFilterCtrl.value;

    this.rowsFiltered = this.rowsAll.filter((row) => {
      let matchesStatus = true;
      if (statusFilter === 'done') matchesStatus = this.isDone(row);
      else if (statusFilter === 'pending') matchesStatus = !this.isDone(row) && !this.isOverdue(row);
      else if (statusFilter === 'overdue') matchesStatus = this.isOverdue(row);

      return matchesStatus;
    });
  }

  // === Abrir modal para criar ===
  createActivity = () => {
    this.isEditing = false;
    this.editingId = undefined;
    this.editingInitial = undefined;
    this.modalOpen = true;
  }

  // === Abrir modal para editar (chamado pelo botão da linha) ===
  onEdit(row: ActivityRow): void {
    const a = this.rawById.get(row.id);
    if (!a) return;

    this.isEditing = true;
    this.editingId = a.id;
    this.editingInitial = this.toFormInitial(a);
    this.modalOpen = true;
  }

  // === Handlers do modal ===
  onCreated = (created: ActivityModel) => {
    this.modalOpen = false;
    this.rawById.set(created.id, created);
    this.rowsAll = [this.mapActivityToRow(created), ...this.rowsAll];
    this.applyFiltering();
  };

  onUpdated = (updated: ActivityModel) => {
    this.modalOpen = false;
    this.rawById.set(updated.id, updated);
    this.rowsAll = this.rowsAll.map(r => r.id === updated.id ? this.mapActivityToRow(updated) : r);
    this.applyFiltering();
  };

  onClosedModal = () => { this.modalOpen = false; };

  // === Utils p/ converter duration ===
  convertDurationToMinutes(durationStr: string | null | undefined): number | string {
    if (!durationStr || typeof durationStr !== 'string') return '0';
    const parts = durationStr.split(':');
    if (parts.length < 2) return '0';
    const hours = parseInt(parts[0], 10) || 0;
    const minutes = parseInt(parts[1], 10) || 0;
    return (hours * 60) + minutes;
  }

  private p2(n: number) { return String(n).padStart(2, '0'); }
  private hhmm(d: Date) { return `${this.p2(d.getHours())}:${this.p2(d.getMinutes())}`; }
  private ymd(d: Date) { return `${d.getFullYear()}-${this.p2(d.getMonth()+1)}-${this.p2(d.getDate())}`; }

  private toFormInitial(a: ActivityModel): Required<ActivitiesListComponent['editingInitial']> {
    const d = a.started_at ? new Date(a.started_at) : new Date();
    const durMin = this.convertDurationToMinutes(a.duration);
    const ownerId =
    (a as any).user_id ??
    (typeof (a as any).user === 'object' && (a as any).user?.id) ??
    (a as any).user ??
    '';

    return {
      subject: a.title ?? '',
      description: a.description ?? '',
      date: this.ymd(d),
      time: this.hhmm(d),
      duration: typeof durMin === 'number' ? durMin : 0,
      typeId: (a.type as string) || 'task',
      ownerId: ownerId ? String(ownerId) : '',
      reminder: 'none',
      dealId: a.deal ? String(a.deal) : '',
      companyId: '',
      personId: a.person ? String(a.person) : '',
      attendeesIds: [],
    };
  }

  isDone = (row: ActivityRow): boolean => {
    return !!row.finishedAt;
  };

  // Está atrasada? (prazo passou e não está concluída)
  isOverdue = (row: ActivityRow): boolean => {
    if (!row.due || this.isDone(row)) return false;
    const dueMs = new Date(row.due).getTime();
    return Number.isFinite(dueMs) && dueMs < Date.now();
  };

  // marcar como concluída
  markDone(row: ActivityRow) {
    this.loading = true;
    this.api.updateActivity({ id: row.id, status: 'done', }).subscribe({
      next: (updated) => {
        this.rawById.set(updated.id, updated);
        this.rowsAll = this.rowsAll.map(r => r.id === updated.id ? this.mapActivityToRow(updated) : r);
        this.applyFiltering();
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error || 'Não foi possível concluir a atividade.';
        this.loading = false;
      }
    });
  }

  // reabrir (voltar a pendente)
  markPending(row: ActivityRow) {
    this.loading = true;
    this.api.updateActivity({ id: row.id, status: 'pending' }).subscribe({
      next: (updated) => {
        this.rawById.set(updated.id, updated);
        this.rowsAll = this.rowsAll.map(r => r.id === updated.id ? this.mapActivityToRow(updated) : r);
        this.applyFiltering();
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error || 'Não foi possível reabrir a atividade.';
        this.loading = false;
      }
    });
  }

  activityColumns: TableColumn<ActivityRow>[] = [
    { label: 'Assunto / Descrição', property: 'subject', type: 'text' },
    { label: 'Responsável',         property: 'owner',     type: 'text' },
    { label: 'Oportunidade',        property: 'deal',      type: 'text' },
    { label: 'Pessoa',              property: 'person',    type: 'text' },
    {
      label: 'Início',
      property: 'start',
      type: 'text',
      cssClasses: ['whitespace-nowrap', 'min-w-[120px]'],
    },
    {
      // Mantendo 'duration' como campo bruto, idealmente um pipe formataria isso.
      label: 'Duração',
      property: 'duration',
      type: 'text',
    },
    {
      label: 'Prazo',
      property: 'due',
      type: 'text',
      cssClasses: ['whitespace-nowrap', 'min-w-[120px]'],
    },
    {
      label: 'Data Conclusão',
      property: 'finishedAt',
      type: 'text',
      cssClasses: ['whitespace-nowrap', 'min-w-[120px]'],
    },
    {
      label: 'Ações',
      property: 'actions',
      type: 'buttons',
      cssClasses: ['text-center'],
      buttons: [
        {
          icon: 'mat:done',
          tooltip: 'Concluir',
          show: (r: ActivityRow) => !this.isDone(r),
          onClick: (r: ActivityRow) => this.markDone(r),
        },
        {
          icon: 'mat:settings_backup_restore',
          tooltip: 'Reabrir',
          show: (r: ActivityRow) => this.isDone(r),
          onClick: (r: ActivityRow) => this.markPending(r),
        },
        {
          icon: 'mat:edit',
          tooltip: 'Editar',
          onClick: (r: ActivityRow) => this.onEdit(r),
        },
      ],
    },
  ];
}
