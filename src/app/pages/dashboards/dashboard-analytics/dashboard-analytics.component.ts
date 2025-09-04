import { Component } from '@angular/core';
import { defaultChartOptions } from '@vex/utils/default-chart-options';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { WidgetTableComponent } from '../components/widgets/widget-table/widget-table.component';
import { WidgetLargeChartComponent } from '../components/widgets/widget-large-chart/widget-large-chart.component';
import { WidgetQuickValueCenterComponent } from '../components/widgets/widget-quick-value-center/widget-quick-value-center.component';
import { WidgetLargeGoalChartComponent } from '../components/widgets/widget-large-goal-chart/widget-large-goal-chart.component';
import { WidgetQuickLineChartComponent } from '../components/widgets/widget-quick-line-chart/widget-quick-line-chart.component';
import { WidgetAssistantComponent } from '../components/widgets/widget-assistant/widget-assistant.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexSecondaryToolbarComponent } from '@vex/components/vex-secondary-toolbar/vex-secondary-toolbar.component';
import { DashboardService, DateFilter, Lead, PresetType } from 'src/app/services/dashboard.service';
import { interval, Subscription } from 'rxjs';
import { NgModel, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'vex-dashboard-analytics',
  templateUrl: './dashboard-analytics.component.html',
  styleUrls: ['./dashboard-analytics.component.scss'],
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    WidgetQuickValueCenterComponent,
    WidgetTableComponent, FormsModule, CommonModule
  ]
})
export class DashboardAnalyticsComponent {
  tableColumns: TableColumn<Lead>[] = [
    {
      label: '',
      property: 'status',
      type: 'badge'
    },
    {
      label: 'PRODUCT',
      property: 'name',
      type: 'text'
    },
    {
      label: '$ PRICE',
      property: 'price',
      type: 'text',
      cssClasses: ['font-medium']
    },
    {
      label: 'DATE',
      property: 'timestamp',
      type: 'text',
      cssClasses: ['text-secondary']
    }
  ];

  series: ApexAxisChartSeries = [
    {
      name: 'Subscribers',
      data: [28, 40, 36, 0, 52, 38, 60, 55, 67, 33, 89, 44]
    }
  ];

  userSessionsSeries: ApexAxisChartSeries = [
    {
      name: 'Users',
      data: [10, 50, 26, 50, 38, 60, 50, 25, 61, 80, 40, 60]
    },
    {
      name: 'Sessions',
      data: [5, 21, 42, 70, 41, 20, 35, 50, 10, 15, 30, 50]
    }
  ];

  salesSeries: ApexAxisChartSeries = [
    {
      name: 'Sales',
      data: [28, 40, 36, 0, 52, 38, 60, 55, 99, 54, 38, 87]
    }
  ];

  pageViewsSeries: ApexAxisChartSeries = [
    {
      name: 'Page Views',
      data: [405, 800, 200, 600, 105, 788, 600, 204]
    }
  ];

  uniqueUsersSeries: ApexAxisChartSeries = [
    {
      name: 'Unique Users',
      data: [356, 806, 600, 754, 432, 854, 555, 1004]
    }
  ];

  uniqueUsersOptions = defaultChartOptions({
    chart: {
      type: 'area',
      height: 100
    },
    colors: ['#ff9800']
  });

    
  presets: { label: string; value: PresetType }[] = [
    { label: 'Última 1h', value: 'last1h' },
    { label: 'Últimas 3h', value: 'last3h' },
    { label: 'Últimas 6h', value: 'last6h' },
    { label: 'Últimas 12h', value: 'last12h' },
    { label: 'Hoje', value: 'today' },
    { label: 'Ontem', value: 'yesterday' },
    { label: 'Últimos 7 dias', value: 'last7d' },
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

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadMetrics();
    this.loadLeads(); 
  }

  onPresetChange(preset: PresetType) {
    this.selectedPreset = preset;
    if (preset !== 'custom') {
      // consulta imediata para presets prontos
      this.loadMetrics();
    }
  }

  applyCustomRange() {
    if (!this.customFrom || !this.customTo) {
      console.warn('Selecione as duas datas (de/até) para aplicar o intervalo personalizado.');
      return;
    }
    const fromDate = new Date(this.customFrom);
    const toDate = new Date(this.customTo);
    if (isNaN(+fromDate) || isNaN(+toDate) || fromDate > toDate) {
      console.warn('Intervalo de datas inválido.');
      return;
    }
    this.loadMetrics({
      preset: 'custom',
      from: fromDate,
      to: toDate,
    });
    console.log(fromDate, toDate)
  }


  loadLeads(filter?: DateFilter) {
    this.loading = true;

    const effectiveFilter: DateFilter = filter ?? (
      this.selectedPreset === 'custom'
        ? {
            preset: 'custom',
            from: this.customFrom ? new Date(this.customFrom) : undefined,
            to: this.customTo ? new Date(this.customTo) : undefined,
          }
        : { preset: this.selectedPreset }
      );
    this.dashboardService.fetchLeads(effectiveFilter).subscribe({
      next: (data) => {
        this.leadsData = data;
        console.log('Leads carregados:', data);
      },
      error: (error) => {
        console.error('Erro ao carregar leads:', error);
        this.error = 'Erro ao carregar leads';
      }
    });
  }

  // Se estiver usando loadMetrics também, declare-o
   loadMetrics(filter?: DateFilter) {
    this.loading = true;

    const effectiveFilter: DateFilter = filter ?? (
      this.selectedPreset === 'custom'
        ? {
            preset: 'custom',
            from: this.customFrom ? new Date(this.customFrom) : undefined,
            to: this.customTo ? new Date(this.customTo) : undefined,
          }
        : { preset: this.selectedPreset }
      );

    this.dashboardService.fetchMetrics(effectiveFilter).subscribe({
      next: (data) => {
        this.metricsData = data;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Erro ao carregar métricas';
        this.loading = false;
        console.error('Erro:', error);
      }
    });
  }

  // Método para recarregar (se estiver usando no template)
  reloadData() {
    this.loadMetrics();
    this.loadLeads();
  }

  autoRefresh: boolean = false; // começa desativado
  private refreshSub?: Subscription;

  toggleAutoRefresh() {
    if (this.autoRefresh) {
      // ativa o autorefresh
      this.refreshSub = interval(60000).subscribe(() => {
        this.reloadData()
      });
    } else {
      // desativa o autorefresh
      this.refreshSub?.unsubscribe();
    }
  }


  

}
