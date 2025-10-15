import { Component } from '@angular/core';
import { WidgetQuickValueCenterComponent } from '../components/widgets/widget-quick-value-center/widget-quick-value-center.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DashboardService, DateFilter, Lead, PresetType } from 'src/app/services/dashboard.service';
import { from, interval, Subscription } from 'rxjs';
import { NgModel, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StatusInstanceComponent } from 'src/app/layouts/components/status-instance/status-instance.component';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { VexLayoutService } from '@vex/services/vex-layout.service'; // <-- importar


@Component({
  selector: 'vex-dashboard-analytics',
  templateUrl: './dashboard-analytics.component.html',
  styleUrls: ['./dashboard-analytics.component.scss'],
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    WidgetQuickValueCenterComponent,
    FormsModule, CommonModule, StatusInstanceComponent
  ]
})


export class DashboardAnalyticsComponent {
    
  presets: { label: string; value: PresetType }[] = [
    //{ label: 'Última 1h', value: 'last1h' },
    //{ label: 'Últimas 3h', value: 'last3h' },
    //{ label: 'Últimas 6h', value: 'last6h' },
    //{ label: 'Últimas 12h', value: 'last12h' },
    { label: 'Hoje', value: 'today' },
    //{ label: 'Ontem', value: 'yesterday' },
    //{ label: 'Últimos 7 dias', value: 'last7d' },
    { label: 'Total', value: 'total' },
    { label: 'Personalizado', value: 'custom' },
  ];

  selectedPreset: PresetType = 'today'

  customFrom?: string;
  customTo?: string;

  metricsData: any;
  leadsData: any;
  loading = false;
  error: string | null = null;


  constructor(private dashboardService: DashboardService, private layoutService: VexLayoutService, private matIconRegistry: MatIconRegistry, private sanitizer: DomSanitizer) {
     const icons = [
      'Ativo 1',
      'Ativo 2',
      'Ativo 3',
      'Ativo 4',
      'Ativo 5',
      'Ativo 6',
      'Ativo 7',
      'Ativo 8',
      'Ativo 9',
      'Ativo 10',
      'Ativo 11',
      'Ativo 12',
      'Ativo 13',
      'Ativo 14',
      'Ativo 15',
      'Ativo 16',
      'Ativo 17',
      'Ativo 18',
      'Ativo 19',
      'Ativo 20',
      'Ativo 21',
    ];

      icons.forEach(icon => {
        this.matIconRegistry.addSvgIcon(
          icon,
          this.sanitizer.bypassSecurityTrustResourceUrl(`assets/img/icons/icons_dashboard/${icon}.svg`)
        );
      });
  }

  openSidenav() {
    this.layoutService.openSidenav();
    this.layoutService.expandSidenav();
  }

      

 
    

  ngOnInit() {
    this.loadLeadsQualificados();
    this.loadConversasIniciadas()
    this.loadReunioesAgendadas()
    this.loadShowRate()
    this.loadTempoMedioResposta()
    this.loadAgendamentoPorLead()
    this.loadLeadsPerdidos()

    const dateFilter: DateFilter = {preset: 'today'} 
  }


  onPresetChange(preset: PresetType) {
    this.selectedPreset = preset;
    if (preset !== 'custom') {
      this.loadLeadsQualificados();
      this.loadConversasIniciadas()
      this.loadReunioesAgendadas()
      this.loadAgendamentoPorLead()
      this.loadShowRate()
      this.loadTempoMedioResposta()
      this.loadLeadsPerdidos()

    }
  }

  applyCustomRange() {
     if (!this.customFrom || !this.customTo) {
    console.warn('Selecione as duas datas (de/até) para aplicar o intervalo personalizado.');
    
    return;
    }

  
  const fromDate = this.parseDateInputLocal(this.customFrom);
  const toDate   = this.parseDateInputLocal(this.customTo);

  if (isNaN(+fromDate) || isNaN(+toDate) || fromDate > toDate) {
    console.warn('Intervalo de datas inválido.');
    return;
  }
  this.loadConversasIniciadas({
    preset: 'custom',
    from: fromDate,
    to: toDate
  })

  this.loadLeads({
    preset: 'custom',
    from: fromDate,
    to: toDate,
  });
  this.loadLeadsQualificados({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  this.loadReunioesAgendadas({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  this.loadAgendamentoPorLead({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  this.loadShowRate({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  this.loadTempoMedioResposta({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  this.loadLeadsPerdidos({
    preset:'custom',
    from: fromDate,
    to: toDate
  })
  }

  private parseDateInputLocal(input: string): Date {
  if (!input) return new Date(NaN);
  if (input.includes('-')) {
    const [yyyy, mm, dd] = input.split('-').map(Number);
    return new Date(yyyy, (mm ?? 1) - 1, dd ?? 1); 
  } else {
    const [dd, mm, yyyy] = input.split('/').map(Number);
    return new Date(yyyy, (mm ?? 1) - 1, dd ?? 1); 
  }
}


  loadLeads(filter?: DateFilter) {
    this.loading = true;

    const effectiveFilter: DateFilter = filter ?? (
      this.selectedPreset === 'custom'
        ? {
            preset: 'custom',
            from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
            to: this.customTo   ? this.parseDateInputLocal(this.customTo)   : undefined,
          }
        : { preset: this.selectedPreset }
      );
    this.dashboardService.fetch(effectiveFilter, 'leadsqualificados').subscribe({
      next: (data) => {
        this.leadsData = data;
        this.loading = false
        console.log('Leads carregados:', data);
      },
      error: (error) => {
        console.error('Erro ao carregar leads:', error);
        this.error = 'Erro ao carregar leads';
        this.loading = false
      }
    });
  }

  currentLeadsQualificados: number = 0
  previousLeadsQualificados: number = 0
  variacaoLeadsQualificados: number = 0


  loadLeadsQualificados(filter?: DateFilter) {

    this.loading = true
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'leadsqualificados').subscribe({
    next: (data) => {
      this.currentLeadsQualificados = data.current_value;
      this.previousLeadsQualificados = data.previous_value;
      this.variacaoLeadsQualificados = data.variacao
      console.log('Leads Qualificados:', data);
    },
    error: (error) => {
      console.error('Erro ao carregar leads qualificados:', error);
      this.error = 'Erro ao carregar leads qualificados';
    }
  });
  }

  currentConversasIniciadas: number = 0
  previousConversasIniciadas: number = 0
  variacaoConversasIniciadas: number = 0

  loadConversasIniciadas(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'conversasiniciadas').subscribe({
    next: (data) => {
      this.currentConversasIniciadas = data.current_value;
      this.previousConversasIniciadas = data.previous_value;
      this.variacaoConversasIniciadas = data.variacao
    },
    error: (error) => {
      console.error('Erro ao carregar conversas iniciadas:', error);
    }
  });
  }

  currentReunioesAgendadas: number = 0
  previousReunioesAgendadas: number = 0
  variacaoReunioesAgendadas: number = 0

  loadReunioesAgendadas(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'reunioesagendadas').subscribe({
    next: (data) => {
      this.currentReunioesAgendadas = data.current_value;
      this.previousReunioesAgendadas = data.previous_value;
      this.variacaoReunioesAgendadas = data.variacao
      console.log('current: ', this.currentReunioesAgendadas)
    },
    error: (error) => {
      console.error('Erro ao carregar Reuniões agendadas:', error);
    }
  });
  }

  currentAgendamentoPorLead: number = 0
  previousAgendamentoPorLead: number = 0
  variacaoAgendamentoPorLead: number = 0

  loadAgendamentoPorLead(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'agendamentoporlead').subscribe({
    next: (data) => {
      this.currentAgendamentoPorLead = data.current_value;
      this.previousAgendamentoPorLead = data.previous_value;
      this.variacaoAgendamentoPorLead = data.variacao
      console.log('current: ', this.currentAgendamentoPorLead)
    },
    error: (error) => {
      console.error('Erro ao carregar agendamento por lead:', error);
    }
  });
  }

  currentShowRate: number = 0
  previousShowRate: number = 0
  variacaoShowRate: number = 0

  loadShowRate(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'showrate').subscribe({
    next: (data) => {
      this.currentShowRate = data.current_value;
      this.previousShowRate = data.previous_value;
      this.variacaoShowRate = data.variacao
      console.log('current: ', this.currentShowRate)
    },
    error: (error) => {
      console.error('Erro ao carregar show rate:', error);
    }
  });
  }
  currentTempoMedioResposta: number = 0
  previousTempoMedioResposta: number = 0
  variacaoTempoMedopResposta: number = 0
  
  loadTempoMedioResposta(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'tempomedioresposta').subscribe({
    next: (data) => {
      this.currentTempoMedioResposta = data.current_value;
      this.previousTempoMedioResposta = data.previous_value;
      this.variacaoTempoMedopResposta = data.variacao
      console.log('current: ', this.currentShowRate)
    },
    error: (error) => {
      console.error('Erro ao carregar tempo médio de resposta:', error);
    }
  });
  }


  currentLeadsPerdidos: number = 0
  previousLeadsPerdidos: number = 0
  variacaoLeadsPerdidos: number = 0
  
  loadLeadsPerdidos(filter?: DateFilter) {
    const effectiveFilter: DateFilter = filter ?? (
    this.selectedPreset === 'custom'
      ? {
          preset: 'custom',
          from: this.customFrom ? this.parseDateInputLocal(this.customFrom) : undefined,
          to: this.customTo ? this.parseDateInputLocal(this.customTo) : undefined,
        }
      : { preset: this.selectedPreset }
  );

  this.dashboardService.fetch(effectiveFilter, 'taxaleadsperdidos').subscribe({
    next: (data) => {
      this.currentLeadsPerdidos = data.current_value;
      this.previousLeadsPerdidos = data.previous_value;
      this.variacaoLeadsPerdidos = data.variacao
      console.log('current: ', this.currentLeadsPerdidos)
      this.loading = false
    },
    error: (error) => {
      console.error('Erro ao carregar leads perdidos:', error);
      this.loading = false
    }
  });
  }

  reloadData() {
    this.loadLeadsQualificados();
    this.loadConversasIniciadas();
    this.loadAgendamentoPorLead()
    this.loadShowRate()
    this.loadTempoMedioResposta()
    this.loadLeadsPerdidos()
  }

  autoRefresh: boolean = false; 
  private refreshSub?: Subscription;

  toggleAutoRefresh() {
    if (this.autoRefresh) {
      this.refreshSub = interval(60000).subscribe(() => {
        this.reloadData()
      });
    } else {
      this.refreshSub?.unsubscribe();
    }
  }
  totalAlice: number = 0;

  loadTotalAlice(filter?: DateFilter) {
  let params: any = {};
  if (filter?.preset === 'custom') {
    if (filter.from) params.from = filter.from.toISOString();
    if (filter.to) params.to = filter.to.toISOString();
  }
  this.dashboardService.getTotalAlice(params).subscribe({
    next: (data) => this.totalAlice = data.total,
    error: (err) => console.error('Erro ao carregar total de Alice', err)
  });
}
}
