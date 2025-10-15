// atividades.component.ts
import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HeaderComponent } from '../../dashboards/components/header/header.component';
import { ActivitiesService, ActivityModel } from 'src/app/services/activities.service';
import { FormAtividadeComponent } from '../components/form-atividade/form-atividade.component';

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
  templateUrl: './atividades.component.html',
  styleUrls: ['./atividades.component.scss'],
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
    FormAtividadeComponent, 
  ],
})
export class ActivitiesListComponent implements OnInit {
  // [CHANGE] — não usaremos mais dealId obrigatório
  @Input() dealId?: number;

  globalSearch = new FormControl('');
  pageSizeCtrl = new FormControl(20);

  loading = false;
  error: string | null = null;

  rowsAll: ActivityRow[] = [];
  rowsFiltered: ActivityRow[] = [];

  // [ADD] — estado do modal e da edição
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

  // [ADD] — guardamos os ActivityModel “crus” para reabrir em edição com dados completos
  private rawById = new Map<number, ActivityModel>();

  constructor(private api: ActivitiesService) {}

  ngOnInit(): void {
    this.load();
  }

  // === API ===
  load(status?: string) {
    this.loading = true;
    this.error = null;

    // [CHANGE] — sem deal obrigatório, listamos tudo (pode passar filtros no service se quiser)
    this.api.getActivities(status).subscribe({
      next: (list) => {
        // [ADD] — preencher o mapa raw
        this.rawById.clear();
        list.forEach(a => this.rawById.set(a.id, a));

        this.rowsAll = list.map(this.mapActivityToRow);
        this.applyFiltering();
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
    comment: '',
    deal: a.deal_title ?? null,
    person: a.person_name ?? null,
    company: '',
    start: a.started_at,
    duration: a.duration ?? null,
    due: a.due_at ?? null,
    finishedAt: a.done_at ?? null,
  });

  // === Filtro local ===
  applyFiltering(): void {
    const term = (this.globalSearch.value || '').toLowerCase().trim();
    if (!term) {
      this.rowsFiltered = [...this.rowsAll];
      return;
    }
    this.rowsFiltered = this.rowsAll.filter((r) => {
      const blob = `${r.subject} ${r.owner} ${r.comment ?? ''} ${r.deal ?? ''} ${r.person ?? ''} ${r.company ?? ''}`.toLowerCase();
      return blob.includes(term);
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
  onEdit(row: ActivityRow): void {      // [ADD]
    const a = this.rawById.get(row.id);
    if (!a) return;

    this.isEditing = true;
    this.editingId = a.id;
    this.editingInitial = this.toFormInitial(a); // converte ActivityModel -> ActivityFormValue
    this.modalOpen = true;
  }

  // === Handlers do modal ===
  onCreated = (created: ActivityModel) => {  // [ADD]
    this.modalOpen = false;
    this.rawById.set(created.id, created);
    this.rowsAll = [this.mapActivityToRow(created), ...this.rowsAll];
    this.applyFiltering();
  };

  onUpdated = (updated: ActivityModel) => {  // [ADD]
    this.modalOpen = false;
    this.rawById.set(updated.id, updated);
    this.rowsAll = this.rowsAll.map(r => r.id === updated.id ? this.mapActivityToRow(updated) : r);
    this.applyFiltering();
  };

  onClosedModal = () => { this.modalOpen = false; }; // [ADD]

  // === Utils p/ converter duration ===
  convertDurationToMinutes(durationStr: string | null | undefined): number | string {
    if (!durationStr || typeof durationStr !== 'string') return '0';
    const parts = durationStr.split(':');
    if (parts.length < 2) return 'N/A';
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
  // usamos finishedAt (done_at) recebido do backend
  return !!row.finishedAt;
};

// Está atrasada? (prazo passou e não está concluída)
isOverdue = (row: ActivityRow): boolean => {
  if (!row.due || this.isDone(row)) return false;
  const dueMs = new Date(row.due).getTime();
  return Number.isFinite(dueMs) && dueMs < Date.now();
};

// classes de linha conforme status
rowClass(row: ActivityRow) {
  return {
    'bg-green-50': this.isDone(row),                          // concluída → verde claro
    'bg-rose-50': this.isOverdue(row) && !this.isDone(row),   // atrasada → vermelho claro
    'hover:bg-gray-50': true                                  // mantém hover padrão
  };
}

// marcar como concluída
markDone(row: ActivityRow) {
  this.loading = true;
  this.api.updateActivity({ id: row.id, status: 'done', }).subscribe({
    next: (updated) => {
      // atualiza os “raw” e as linhas derivadas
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
}
