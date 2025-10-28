import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { MatTable } from '@angular/material/table';

type FilterColumn = 'nome' | 'telefone';
type FilterState = { nome: string; telefone: string };

interface DataRow {
  nome?: string;
  telefone?: string;
}

@Component({
  selector: 'vex-widget-table',
  templateUrl: './widget-table.component.html',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule,
    NgFor,
    NgIf,
    NgClass,
    MatTooltipModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    MatSelectModule,
    MatOptionModule,
  ]
})
export class WidgetTableComponent<T>
  implements OnInit, OnChanges, AfterViewInit {
  
  @Input() rowClass?: (row: T) => string | string[] | { [klass: string]: boolean };
  @Input() isOverdueFn?: (row: T) => boolean;
  @Input() overdueBadgeColumn: string = 'due';
  @Input() overdueBadgeLabel: string = 'Atrasada';
  @Input({ required: true }) data!: T[];
  @Input({ required: true }) columns!: TableColumn<T>[];
  @Input() pageSize = 10;

  @Input() globalFilterFn?: (row: T, term: string) => boolean;

  @Input() pageSizeOptions: number[] = [10, 20, 40, 80]
  visibleColumns: string[] = [];
  dataSource = new MatTableDataSource<T>();

  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;
  @ViewChild(MatTable) table?: MatTable<T>;

  // estado interno
  dataFiltered: T[] = [];
    
  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Initial setup
    this.dataFiltered = [...(this.data || [])];
    this.dataSource.data = this.dataFiltered;

    // Predicate do MatTableDataSource
    this.dataSource.filterPredicate = (row: T, raw: string) => {
      const term = (raw ?? '').toLowerCase().trim();
      return this.defaultGlobalFilter(row, term);
    };

    this.visibleColumns = this.columns.map(c => c.property);
    this.syncDataSource();
  }

  isSvgIcon(name?: string | null): boolean {
    return !!name && name.includes(':'); // ex.: "mat:done"
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['columns']?.currentValue) {
      this.visibleColumns = this.columns.map(c => c.property);
    }
    
    if (changes['data']?.currentValue) {
      // 1. **CORREÇÃO:** Atualiza a lista interna base com os novos dados
      this.dataFiltered = [...(this.data || [])];

      // 2. Aplica a nova lista ao MatTableDataSource e atualiza a view
      this.syncDataSource();

      // 3. Força o check de detecção de mudança.
      this.cdr.markForCheck();
      
      // Volta para a primeira página para garantir que os novos dados sejam visíveis
      this.paginator?.firstPage();
    }
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.paginator.pageSize = this.pageSize;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
    this.syncDataSource();
  }

  applyGlobalFilter(filterValue: string) {
    const term = (filterValue ?? '').trim().toLowerCase();

    if (!term) {
      this.dataFiltered = [...this.data];
    } else {
      this.dataFiltered = this.data.filter((row: T) =>
        this.defaultGlobalFilter(row, term)
      );
    }

    this.syncDataSource();
    this.paginator?.firstPage();
  }

  // ===== Helpers =====
  removeUnderline(value: string): string {
    return value.replace(/_/g, ' ');
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    if (this.paginator) {
      this.paginator.pageSize = size;
      this.paginator.firstPage();
    }
    this.dataSource._updateChangeSubscription(); 
  }

  // **CORREÇÃO:** Centraliza o update e notifica a MatTable para re-renderizar
  private syncDataSource() {
    this.dataSource.data = this.dataFiltered;
    // CRÍTICO: Notifica o MatTableDataSource sobre a mudança de dados.
    this.dataSource._updateChangeSubscription(); 
    // CRÍTICO: Força o redraw da MatTable.
    if (this.table) this.table.renderRows(); 
  }

  private defaultGlobalFilter(row: T, term: string): boolean {
    if (this.globalFilterFn) return this.globalFilterFn(row, term);
    // fallback: tenta achar o termo em qualquer valor stringificável do row
    try {
      const blob = Object.values(row ?? {})
        .map(v => (v == null ? '' : String(v)))
        .join(' ')
        .toLowerCase();
      return blob.includes(term);
    } catch {
      return true;
    }
  }
}
