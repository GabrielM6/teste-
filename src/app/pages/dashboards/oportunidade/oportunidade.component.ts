import { Component, Input, signal } from '@angular/core';
import { HeaderComponent } from '../components/header/header.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { scrumboards } from 'src/static-data/scrumboard';

export interface Opportunity {
  id: string;
  valorPS: number;
  valorMRR: number;
  tempoDias: number;         // ex.: 161
  dataCriacao: string;       // ISO
  previsaoFechamento?: string | null;
  origem?: string | null;
  observacao?: string | null;
  ultimaAtualizacaoISO: string;
}

export type HistoryKind =
  | 'automation_failed'
  | 'automation_ok'
  | 'note'
  | 'email'
  | 'activity';

export interface HistoryEntry {
  id: string;
  kind: HistoryKind;
  title: string;            
  subtitle?: string;       
  body?: string;            
  createdAtISO: string; }


@Component({
  selector: 'vex-oportunidade',
  standalone: true,
  imports: [HeaderComponent, MatIconModule, CommonModule, FormsModule],
  templateUrl: './oportunidade.component.html',
  styleUrl: './oportunidade.component.scss'
})

export class OportunidadeComponent {

  data = scrumboards

  steps = [
    { name: 'Novos', days: 131, id: 1 },
    { name: 'Abertura', days: 5, id:2 },
    { name: 'Conexão', days: 21, id:3 },
    { name: 'Qualificados', days: '< 1', id:4 },
    { name: 'No show', days: '< 1', id:5 },
    { name: 'Agendamento', days: '< 1', id:6 },
    { name: 'Oportunidade', id:7 }
  ];

  constructor(private route: ActivatedRoute) {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.currentOportunidade = +params['id'];
      }
    });
  }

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
    return this.steps.findIndex(s => s.id === this.oportunidade?.idCol);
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
  });

  // Histórico (você pode pagina/filtrar no serviço)
  pageSize = signal<number>(10);
  filtro = signal<string>('');
  historico = signal<HistoryEntry[]>([
    {
      id: 'h1',
      kind: 'automation_failed',
      title: 'Ação automática falhou',
      subtitle:
        'A ação automática Deletar campos customizados qualificacao e agendamento - Etapas iniciais | Conexão falhou devido ao erro:',
      body: 'Código de erro desconhecido (0)',
      createdAtISO: '2025-09-13T09:18:00-03:00'
    }
  ]);

  setPageSize(n: number) {
    this.pageSize.set(n);
  }

}
