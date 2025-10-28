import { Component } from '@angular/core';
import { WidgetTableComponent } from './components/widget-table/widget-table.component';
import { Lead } from 'src/app/services/dashboard.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Input, OnInit, ViewChild } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { DashboardService, DateFilter, PresetType } from 'src/app/services/dashboard.service';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { FormsModule } from '@angular/forms';
import { interval, Subscription } from 'rxjs';
import { StatusInstanceComponent } from 'src/app/pages/pages/instance-settings/components/status-instance/status-instance.component';
import { VexLayoutService } from '@vex/services/vex-layout.service'; // <-- importar
import { ChangeDetectorRef } from '@angular/core';






@Component({
  selector: 'vex-leads',
  standalone: true,
  imports: [ MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule, MatChipsModule, CommonModule, WidgetTableComponent, FormsModule, StatusInstanceComponent],
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss'
})
export class LeadsComponent {

    tableColumns: TableColumn<Lead>[] = [
      {
        label: 'Nome',
        property: 'nome',
        type: 'text'
      },
      {
        label: 'Telefone',
        property: 'telefone',
        type: 'text'
      },
      {
        label: 'Oportunidade',
        property: 'id_oportunidade',
        type: 'text',
      },
      {
        label: 'Follow-up',
        property: 'follow_up',
        type: 'text',
        cssClasses: ['text-secondary']
      },
      {
        label: 'Status Conversa',
        property: 'status',
        type: 'text',
        cssClasses: ['text-secondary']
      },
      {
        label: 'Email',
        property: 'email',
        type: 'text',
        cssClasses: ['text-secondary']
      },
      {
        label: 'Status Qualificação',
        property: 'status_qualificacao',
        type: 'text',
        cssClasses: ['text-secondary']
      },
      {
        label: 'Ações',
        property: 'link',
        type: 'button',
        cssClasses: ['text-secondary'],
        action: (row: Lead) => {
          window.open(row.link, '_blank');
        }
      },
    ];

  
  customFrom?: string;
  customTo?: string;
  selectedPreset: PresetType = 'today'
  loading = false;

  presets: { label: string; value: PresetType }[] = [
    { label: 'Hoje', value: 'today' },
    { label: 'Total', value: 'total' },
    { label: 'Personalizado', value: 'custom' },
  ];

  
  leadsData: Lead[] = []
  error: string | null = null;

  constructor(private dashboardService: DashboardService, private layoutService: VexLayoutService,private cdr: ChangeDetectorRef){}

  onPresetChange(preset: PresetType) {
      this.selectedPreset = preset;
      if (preset !== 'custom') {
        this.loadLeads();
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
      this.loadLeads({
        preset: 'custom',
        from: fromDate,
        to: toDate,
      });
      console.log(fromDate, toDate)
    }

  ngOnInit() {
    this.loadLeads();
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
        this.leadsData = data.data.map(lead => ({
          ...lead,
          link: `https://app.pipe.run/pipeline/gerenciador/visualizar/${lead.id_oportunidade}`
        }));
        console.log('Leads carregados:', data);
        this.loading = false
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erro ao carregar leads:', error);
        this.error = 'Erro ao carregar leads';
      }
    });
  }
  reloadData() {
      this.loadLeads();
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

    openSidenav() {
      this.layoutService.openSidenav();
      this.layoutService.expandSidenav();
  }
}
