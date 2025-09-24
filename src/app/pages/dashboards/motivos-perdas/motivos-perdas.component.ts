import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HeaderComponent } from '../components/header/header.component';
import { MotivosPerdasFormComponent } from '../components/motivos-perdas-form/motivos-perdas-form.component';
import { MatDialog } from '@angular/material/dialog';

export interface LossReason {
  id: string;
  title: string; 
  funnels: string[]; 
  enabled: boolean;    
}

@Component({
  selector: 'vex-motivos-perdas',
  standalone: true,
  imports: [CommonModule, FormsModule,
    MatSelectModule, MatIconModule, MatButtonModule,
    MatSlideToggleModule, MatTooltipModule, HeaderComponent],
  templateUrl: './motivos-perdas.component.html',
  styleUrl: './motivos-perdas.component.scss'
})
export class MotivosPerdasComponent {
   allFunnels = [
    'Prospecção - Consórcio', 'Corporate', 'Administrativo - Corporate',
    'Prospecção - Imob', 'Vendas - Consórcio', 'Todos os funis'
  ];

  reasons = signal<LossReason[]>([
    { id: '1', title: 'Achou taxa de juros alta', funnels: ['Prospecção - Consórcio','Corporate','Administrativo - Corporate','Prospecção - Corporate'], enabled: true },
    { id: '2', title: 'Alice - Cliente não respondeu', funnels: ['Prospecção - Consórcio','Prospecção - Imob'], enabled: true },
    { id: '3', title: 'Cadastrou novamente na campanha', funnels: ['Corporate','Prospecção - Corporate'], enabled: true },
    { id: '4', title: 'Cadastrou por engano', funnels: ['Prospecção - Corporate'], enabled: true },
    { id: '5', title: 'Cliente bloqueou WhatsApp', funnels: ['Todos os funis'], enabled: true },
  ]);

  q = signal<string>(''); 
  selectedFunnels = signal<string[]>([]);
  pageSize = signal<number>(20);
  pageIndex = signal<number>(0); 

  filtered = computed(() => {
    const term = this.q().toLowerCase().trim();
    const fset = new Set(this.selectedFunnels());
    return this.reasons().filter(r => {
      const matchesText = !term || r.title.toLowerCase().includes(term);
      const matchesFunnel = fset.size === 0 || r.funnels.some(f => fset.has(f));
      return matchesText && matchesFunnel;
    });
  });

  pageSlice = computed(() => this.filtered().slice(0, this.pageSize()));

  toggleEnabled(r: LossReason, v: boolean) {
    this.reasons.update(arr => arr.map(x => x.id === r.id ? { ...x, enabled: v } : x));
  }
  remove(r: LossReason) {
    this.reasons.update(arr => arr.filter(x => x.id !== r.id));
  }
  edit(r: LossReason) { /* abra dialog/rota */ }
  import() { /* file input */ }
  export() { /* gere CSV */ }
  add() { /* novo motivo */ }

  // textos “Exibindo 1–20 de N”
  get rangeText() {
    const total = this.filtered().length;
    const start = total === 0 ? 0 : 1;
    const end = Math.min(this.pageSize(), total);
    return `Exibindo ${start}-${end} de ${total} resultados.`;
  }

constructor(private dialog: MatDialog) {}
    
    openModal = () => {
      const dialogRef = this.dialog.open(MotivosPerdasFormComponent, {
        width: '600px'
      });
    
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          console.log('Campo adicionado:', result);
        }
      });
    }
}
