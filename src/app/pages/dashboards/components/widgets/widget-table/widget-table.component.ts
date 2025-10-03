import {
  AfterViewInit,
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

import { TableColumn } from '@vex/interfaces/table-column.interface';
import { Lead } from 'src/app/services/dashboard.service';

// ---- Tipos auxiliares FORA da classe (não declare 'type' dentro da classe)
type FilterColumn = 'nome' | 'telefone';
type FilterState = { nome: string; telefone: string };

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
    MatInputModule, CommonModule
  ]
})
export class WidgetTableComponent<T extends Lead>
  implements OnInit, OnChanges, AfterViewInit
{
  @Input({ required: true }) data!: T[];
  @Input({ required: true }) columns!: TableColumn<T>[];
  @Input() pageSize = 6;

  visibleColumns!: Array<keyof T | string>;
  dataSource = new MatTableDataSource<T>();

  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;

  // estado do filtro (nome + telefone)
  private filterState: FilterState = { nome: '', telefone: '' };

  constructor() {}

  ngOnInit(): void {
    this.dataSource.data = this.data;

    // Defina o predicate UMA vez
    this.dataSource.filterPredicate = (row: T, raw: string) => {
      let f: FilterState;
      try {
        f = JSON.parse(raw) as FilterState;
      } catch {
        f = this.filterState;
      }

      const nome = (row.nome ?? '').toLowerCase();
      const tel = (row.telefone ?? '').toLowerCase();

      const okNome = !f.nome || nome.includes(f.nome);
      const okTel = !f.telefone || tel.includes(f.telefone);

      return okNome && okTel;
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['columns']?.currentValue) {
      this.visibleColumns = this.columns.map(c => c.property);
    }
    if (changes['data']?.currentValue) {
      this.dataSource.data = this.data;
    }
  }

  ngAfterViewInit(): void {
    if (this.paginator) this.dataSource.paginator = this.paginator;
    if (this.sort) this.dataSource.sort = this.sort;
  }

  // Recebe string (não evento)
  applyFilter(column: FilterColumn, value: string): void {
    this.filterState[column] = (value ?? '').trim().toLowerCase();
    // MatTableDataSource.filter é string — use JSON para “forçar” mudança a cada digitação
    this.dataSource.filter = JSON.stringify(this.filterState);
  }

}
