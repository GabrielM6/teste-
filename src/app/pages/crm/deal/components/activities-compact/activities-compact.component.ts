import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { ActivitiesService, ActivityModel } from 'src/app/services/activities.service';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { WidgetTableComponent } from 'src/app/pages/dashboards/leads/components/widget-table/widget-table.component';

export interface ActivityCompactRow {
  id: number;
  status: 'Concluída' | 'Atrasada' | 'Pendente';
  start: string | null;    // ISO
  duration: string | null; // "HH:MM:SS"
  type: string;            // task/call/meeting...
  title: string;           // assunto
  owner: string;           // responsável
}

@Component({
  selector: 'app-activities-compact',
  standalone: true,
  imports: [CommonModule, WidgetTableComponent, DatePipe, MatSelectModule, MatOptionModule],
  templateUrl: './activities-compact.component.html',
})
export class ActivitiesCompactComponent implements OnInit, OnChanges {

  /** ⬇️ ID da oportunidade para filtrar as atividades */
  @Input() dealId?: number;

  @Input() pageSize = 20;
  pageSizeOptions = [10, 20, 50, 100];

  loading = false;
  error: string | null = null;

  rows: ActivityCompactRow[] = [];

  constructor(private api: ActivitiesService) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('dealId' in changes && !changes['dealId']?.firstChange) {
      this.load(); // recarrega quando o dealId mudar
    }
  }

  load(status?: string) {
    this.loading = true;

    // Se o seu backend aceitar filtro por deal, você pode expor um método dedicado no service:
    // this.api.getActivitiesByDeal(this.dealId, status).subscribe({ ... })
    // Por enquanto, vamos filtrar no cliente para não quebrar nada.

    this.api.getActivities(status).subscribe({
      next: (list) => {
        const filtered = list.filter(a => this.matchesDeal(a));
        this.rows = filtered.map(this.mapRow);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.detail || 'Erro ao carregar atividades.';
        this.loading = false;
      }
    });
  }

  /** Verifica se a atividade pertence ao deal atual. Tenta várias chaves comuns. */
  private matchesDeal(a: ActivityModel): boolean {
    if (!this.dealId) return true; // sem filtro
    const candidate =
      (a as any).deal ??
      (a as any).deal_id ??
      ((a as any).deal && typeof (a as any).deal === 'object' ? (a as any).deal.id : undefined);

    return Number(candidate) === Number(this.dealId);
  }

  private mapRow = (a: ActivityModel): ActivityCompactRow => {
    const startIso = a.started_at ?? null;
    const isDone = !!a.done_at;
    const isOverdue = !isDone && a.due_at ? new Date(a.due_at).getTime() < Date.now() : false;

    const status: ActivityCompactRow['status'] =
      isDone ? 'Concluída' : (isOverdue ? 'Atrasada' : 'Pendente');

    return {
      id: Number(a.id),
      status,
      start: startIso,
      duration: this.formatDuration(a.duration),
      type: (a.type as string) || 'task',
      title: a.title ?? '',
      owner: a.user_name ?? '',
    };
  };

  // "HH:MM[:SS]" -> "Hh Mmin"
  private formatDuration(d?: string | null): string | null {
    if (!d) return null;
    const parts = d.split(':').map(x => parseInt(x, 10) || 0);
    const h = parts[0] ?? 0, m = parts[1] ?? 0;
    if (h && m) return `${h}h ${m}min`;
    if (h) return `${h}h`;
    if (m) return `${m}min`;
    return '0min';
  }

  // Destaque opcional por status
  rowClass = (row: ActivityCompactRow) => ({
    'bg-rose-50': row.status === 'Atrasada',
    'bg-green-50': row.status === 'Concluída',
  });

  columns: TableColumn<ActivityCompactRow>[] = [
    { label: 'Status',       property: 'status',   type: 'text' },
    { label: 'Data Início',  property: 'start',    type: 'text', cssClasses: ['whitespace-nowrap','min-w-[140px]'] },
    { label: 'Duração',      property: 'duration', type: 'text' },
    { label: 'Tipo',         property: 'type',     type: 'text' },
    { label: 'Título',       property: 'title',    type: 'text' },
    { label: 'Responsável',  property: 'owner',    type: 'text' },
  ];
}
