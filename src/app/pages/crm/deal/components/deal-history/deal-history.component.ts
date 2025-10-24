import { Component, Input, OnChanges, SimpleChanges, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HistoryService } from 'src/app/services/history.service';

type EventKind =
  | 'STAGE_CHANGED'
  | 'VALUE_CHANGED'
  | 'OWNER_CHANGED'
  | 'PROBABILITY_CHANGED'
  | 'STATUS_CHANGED'
  | 'CUSTOM_FIELD_CHANGED'
  | 'AUTOMATION_OK'
  | 'AUTOMATION_FAILED'
  | 'OTHER';

interface StageRef { id: number; name?: string; }
interface UserRef  { id: number; name?: string; avatar_url?: string; }

interface DealHistoryDto {
  id: string;
  account: number;
  deal: number;
  user: UserRef | number;
  event_type: string;
  from_stage?: StageRef | number | null;
  to_stage?: StageRef | number | null;
  field_name?: string | null;
  before_data?: any;
  after_data?: any;
  description?: string | null;
  source: string;
  ip?: string | null;
  user_agent?: string | null;
  created_at: string;
}

export interface DealHistoryUI {
  id: string;
  createdAt: string; // ISO
  eventKind: EventKind;
  fieldName?: string | null;
  fromStage?: StageRef | null;
  toStage?: StageRef | null;
  beforeData?: any;
  afterData?: any;
  description?: string | null;
  user?: UserRef | null;
  source?: string;
}

@Component({
  selector: 'app-deal-history',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule, NgOptimizedImage],
  templateUrl: './deal-history.component.html',
  styleUrls: ['./deal-history.component.scss'],
  providers: [DatePipe, CurrencyPipe]
})
export class DealHistoryComponent implements OnChanges {
  private historyApi = inject(HistoryService);
  private currencyPipe = inject(CurrencyPipe);

  /** ID da oportunidade para carregar o histórico */
  @Input({ required: true }) dealId!: number;

  /** Opções de paginação do seletor rápido */
  @Input() pageSizeOptions: number[] = [10, 25, 50, 100, 200];
  /** Tamanho de página inicial */
  @Input() pageSizeInit = 25;

  // estado
  loading = signal(false);
  error = signal<string | null>(null);
  filtro = signal<string>('');
  pageSize = signal<number>(this.pageSizeInit);
  rows = signal<DealHistoryUI[]>([]);

  // lista filtrada e paginada
  filtered = computed(() => {
    const q = this.filtro().trim().toLowerCase();
    if (!q) return this.rows();
    return this.rows().filter(r => {
      const msg = this.buildMessage(r).toLowerCase();
      const desc = (r.description ?? '').toLowerCase();
      return msg.includes(q) || desc.includes(q);
    });
  });

  page = computed(() => this.filtered().slice(0, this.pageSize()));

  // agrupamento por dia (yyyy-MM-dd)
  grouped = computed(() => {
    const result: Record<string, DealHistoryUI[]> = {};
    for (const r of this.page()) {
      const d = new Date(r.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      (result[key] ||= []).push(r);
    }
    Object.values(result).forEach(arr => arr.sort((a,b)=> +new Date(b.createdAt) - +new Date(a.createdAt)));
    return Object.entries(result).sort((a,b)=> +new Date(b[0]) - +new Date(a[0]));
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dealId'] && Number.isFinite(this.dealId)) {
      this.load();
    }
  }

  setPageSize(n: number) { this.pageSize.set(n); }
  clearFilter() { this.filtro.set(''); }
  onFilter(ev: Event) {
    const target = ev.target as HTMLInputElement | null;
    this.filtro.set(target?.value ?? '');
  }

  private load() {
    this.loading.set(true);
    this.error.set(null);
    this.historyApi.listHistory(this.dealId).subscribe({
      next: (payload) => {
        const arr: DealHistoryDto[] = (payload?.results ?? payload) ?? [];
        const normalized = arr.map(this.adaptRow)
                              .sort((a,b)=> +new Date(b.createdAt) - +new Date(a.createdAt));
        this.rows.set(normalized);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar o histórico.');
        this.loading.set(false);
      }
    });
  }

  /** Adapter snake_case -> UI (com normalização de amount) */
  private adaptRow = (h: DealHistoryDto): DealHistoryUI => {
    const eventKind = this.mapEventKind(h);

    let before = h.before_data;
    let after  = h.after_data;

    if (eventKind === 'VALUE_CHANGED') {
      if (before && typeof before === 'object' && 'amount' in before) before = (before as any).amount;
      if (after  && typeof after  === 'object' && 'amount'  in after) after  = (after  as any).amount;
    }

    return {
      id: h.id,
      createdAt: h.created_at,
      eventKind,
      fieldName: h.field_name ?? null,
      fromStage: this.asStage(h.from_stage),
      toStage: this.asStage(h.to_stage),
      beforeData: before,
      afterData: after,
      description: h.description ?? null,
      user: this.asUser(h.user),
      source: h.source,
    };
  };

  private asStage(s: StageRef | number | null | undefined): StageRef | null {
    if (s == null) return null;
    if (typeof s === 'number') return { id: s };
    return { id: s.id, name: s.name };
  }
  private asUser(u: UserRef | number | undefined): UserRef | null {
    if (!u) return null;
    if (typeof u === 'number') return { id: u };
    return u;
  }

  private mapEventKind(h: DealHistoryDto): EventKind {
    const et = (h.event_type || '').toUpperCase();
    if (et.includes('AUTOMATION_FAILED')) return 'AUTOMATION_FAILED';
    if (et.includes('AUTOMATION_OK') || et.includes('AUTOMATION_SUCCESS')) return 'AUTOMATION_OK';

    // mapeia também por event_type
    switch (et) {
      case 'STAGE_CHANGED': return 'STAGE_CHANGED';
      case 'VALUE_CHANGED': return 'VALUE_CHANGED';
      case 'OWNER_CHANGED': return 'OWNER_CHANGED';
      case 'PROBABILITY_CHANGED': return 'PROBABILITY_CHANGED';
      case 'STATUS_CHANGED': return 'STATUS_CHANGED';
      case 'CUSTOM_FIELD_CHANGED': return 'CUSTOM_FIELD_CHANGED';
    }

    // e por field_name
    const field = (h.field_name || '').toLowerCase();
    switch (field) {
      case 'stage_id': return 'STAGE_CHANGED';
      case 'amount': return 'VALUE_CHANGED';
      case 'owner_id': return 'OWNER_CHANGED';
      case 'probability': return 'PROBABILITY_CHANGED';
      case 'status': return 'STATUS_CHANGED';
      case 'pipeline_id':
      case 'title': return 'CUSTOM_FIELD_CHANGED';
      default: return 'OTHER';
    }
  }

  /** Mensagem amigável por linha **/
  buildMessage(r: DealHistoryUI): string {
    const fromTo = (a?: string | null, b?: string | null) =>
      [a ?? '—', '→', b ?? '—'].join(' ');

    switch (r.eventKind) {
      case 'STAGE_CHANGED': {
        const from = r.fromStage?.name ?? String(r.beforeData ?? '');
        const to   = r.toStage?.name   ?? String(r.afterData ?? '');
        // se o backend já mandou descrição amigável, priorize
        if (r.description) return r.description;
        return `Etapa alterada: ${fromTo(from, to)}`;
      }
      case 'VALUE_CHANGED': {
        const from = this.fmtBRL(r.beforeData);
        const to   = this.fmtBRL(r.afterData);
        return `Valor alterado: ${from} → ${to}`;
      }
      case 'OWNER_CHANGED': {
        const from = (r.beforeData?.name ?? r.beforeData) ?? '—';
        const to   = (r.afterData?.name ?? r.afterData) ?? '—';
        return `Responsável alterado: ${fromTo(String(from), String(to))}`;
      }
      case 'PROBABILITY_CHANGED': {
        const p = (x: any) => (x == null ? '—' : `${Number(this.toNumberLoose(x) ?? x)}%`);
        return `Probabilidade alterada: ${fromTo(p(r.beforeData), p(r.afterData))}`;
      }
      case 'STATUS_CHANGED': {
        return `Status alterado: ${fromTo(String(r.beforeData ?? '—'), String(r.afterData ?? '—'))}`;
      }
      case 'CUSTOM_FIELD_CHANGED': {
        const label = this.prettyFieldName(r.fieldName);
        return `${label} alterado: ${fromTo(this.asText(r.beforeData), this.asText(r.afterData))}`;
      }
      case 'AUTOMATION_FAILED': {
        return `Automação falhou${r.description ? `: ${r.description}` : ''}`;
      }
      case 'AUTOMATION_OK': {
        return `Automação concluída${r.description ? `: ${r.description}` : ''}`;
      }
      default: {
        const label = this.prettyFieldName(r.fieldName);
        return `${label}: ${fromTo(this.asText(r.beforeData), this.asText(r.afterData))}`;
      }
    }
  }

  private prettyFieldName(name?: string | null): string {
    if (!name) return 'Campo';
    const map: Record<string,string> = {
      stage_id: 'Etapa',
      amount: 'Valor',
      owner_id: 'Responsável',
      probability: 'Probabilidade',
      status: 'Status',
      pipeline_id: 'Pipeline',
      title: 'Título',
    };
    if (map[name]) return map[name];
    return name.replace(/_/g,' ').replace(/\b\w/g, m => m.toUpperCase());
  }

  private asText(v: any): string {
    if (v == null) return '—';
    if (typeof v === 'object') {
      const name = (v.name ?? v.title ?? v.label);
      if (name) return String(name);
      try { return JSON.stringify(v); } catch { return String(v); }
    }
    return String(v);
  }

  // --------- Formatadores seguros ---------
  private toNumberLoose(v: any): number | null {
    if (v == null) return null;

    if (typeof v === 'object') {
      const cand = (v.amount ?? v.value ?? v.valor ?? null);
      if (cand != null) return this.toNumberLoose(cand);
      return null;
    }
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }
    if (typeof v === 'number') {
      return Number.isFinite(v) ? v : null;
    }
    if (typeof v === 'string') {
      const s = v.trim();
      if (!s) return null;
      // aceita "1.234,56" ou "1234.56"
      const normalized = s.match(/,\d{2}$/)
        ? s.replace(/\./g, '').replace(',', '.')
        : s.replace(/,/g, '');
      const n = Number(normalized);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  }

  private fmtBRL(anyVal: any): string {
    const n = this.toNumberLoose(anyVal);
    if (n == null) return this.asText(anyVal); // fallback textual
    return this.currencyPipe.transform(n, 'BRL', 'symbol', '1.2-2', 'pt-BR') ?? String(n);
  }

  // Ícones como SVG Material (prefixo "mat:")
  iconFor(r: DealHistoryUI): string {
    switch (r.eventKind) {
      case 'STAGE_CHANGED': return 'mat:swap_horiz';
      case 'VALUE_CHANGED': return 'mat:attach_money';
      case 'OWNER_CHANGED': return 'mat:person';
      case 'PROBABILITY_CHANGED': return 'mat:percent';
      case 'STATUS_CHANGED': return 'mat:flag';
      case 'CUSTOM_FIELD_CHANGED': return 'mat:edit';
      case 'AUTOMATION_OK': return 'mat:task_alt';
      case 'AUTOMATION_FAILED': return 'mat:error';
      default: return 'mat:history';
    }
  }

  chipClass(r: DealHistoryUI): string {
    switch (r.eventKind) {
      case 'STAGE_CHANGED': return 'bg-indigo-100 text-indigo-700';
      case 'VALUE_CHANGED': return 'bg-emerald-100 text-emerald-700';
      case 'OWNER_CHANGED': return 'bg-cyan-100 text-cyan-700';
      case 'PROBABILITY_CHANGED': return 'bg-sky-100 text-sky-700';
      case 'STATUS_CHANGED': return 'bg-violet-100 text-violet-700';
      case 'CUSTOM_FIELD_CHANGED': return 'bg-amber-100 text-amber-700';
      case 'AUTOMATION_OK': return 'bg-green-100 text-green-700';
      case 'AUTOMATION_FAILED': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }
}
