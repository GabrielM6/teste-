import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HeaderComponent } from '../components/header/header.component';
import { MatDialog } from '@angular/material/dialog';
import { CamposFormComponent } from '../components/campos-form/campos-form.component';

export type CampoTipo =
  | 'Texto'
  | 'Número'
  | 'Data'
  | 'Única escolha'
  | 'Múltipla escolha'
  | 'Booleano';

export interface CampoCustomizado {
  id: number;
  nome: string;
  pertenceA: 'Oportunidades' | 'Contatos' | 'Empresas' | 'Atividades' | 'Negócios';
  tipo: CampoTipo;
  valores?: string[];   // opções para escolha única/múltipla
}

@Component({
  selector: 'vex-campos-customizados',
  standalone: true,
  imports: [CommonModule, FormsModule,
    MatSelectModule, MatIconModule, MatButtonModule, MatTooltipModule, HeaderComponent],
  templateUrl: './campos-customizados.component.html',
  styleUrl: './campos-customizados.component.scss'
})
export class CamposCustomizadosComponent {
   registros = signal<CampoCustomizado[]>([
    { id: 684878, nome: '1º Benefício', pertenceA: 'Oportunidades', tipo: 'Única escolha',
      valores: ['Parcela Financiamento', 'Quantidade de Imóveis que Pode Comprar', 'Quantidade de Reformas', 'Cashback de 30%', 'Assistência Jurídica e Contábil', 'Isenção da Consultoria', 'Pagamento somente daqui dois meses'] },
    { id: 684879, nome: '2º Benefício', pertenceA: 'Oportunidades', tipo: 'Única escolha',
      valores: ['Parcela Financiamento', 'Quantidade de Imóveis que Pode Comprar', 'Quantidade de Reformas', 'Cashback de 30%', 'Assistência Jurídica e Contábil', 'Isenção da Consultoria', 'Pagamento somente daqui dois meses'] },
    { id: 684880, nome: '3º Benefício', pertenceA: 'Oportunidades', tipo: 'Única escolha',
      valores: ['Parcela Financiamento', 'Quantidade de Imóveis que Pode Comprar', 'Quantidade de Reformas', 'Cashback de 30%', 'Assistência Jurídica e Contábil', 'Isenção da Consultoria', 'Pagamento somente daqui dois meses'] },
    { id: 684881, nome: '4º Benefício', pertenceA: 'Oportunidades', tipo: 'Única escolha',
      valores: ['Parcela Financiamento', 'Quantidade de Imóveis que Pode Comprar', 'Quantidade de Reformas', 'Cashback de 30%', 'Assistência Jurídica e Contábil', 'Isenção da Consultoria', 'Pagamento somente daqui dois meses'] },
    { id: 684953, nome: 'A venda foi feita em 1º Reunião?', pertenceA: 'Oportunidades', tipo: 'Única escolha', valores: ['Sim','Não'] },
    { id: 547765, nome: 'Administradora', pertenceA: 'Oportunidades', tipo: 'Múltipla escolha', valores: ['HS','Rodobens','Canopus','Bancobras'] },
    { id: 624790, nome: 'Agendado para:', pertenceA: 'Oportunidades', tipo: 'Texto' },
  ]);

  // filtros/estado
  qNome = signal<string>('');        // Pesquisar… (nome)
  qId   = signal<string>('');        // Pesquisar por ID
  pertence = signal<string>('Todos'); // dropdown
  tipo = signal<string>('Todos');     // dropdown
  pageSize = signal<number>(20);

  // listas p/ filtros
  pertenceOptions = ['Todos', 'Oportunidades', 'Contatos', 'Empresas', 'Atividades', 'Negócios'];
  tipoOptions: (CampoTipo | 'Todos')[] = ['Todos', 'Texto', 'Número', 'Data', 'Única escolha', 'Múltipla escolha', 'Booleano'];

  filtrados = computed(() => {
    const nomeTerm = this.qNome().toLowerCase().trim();
    const idTerm = this.qId().trim();
    const p = this.pertence();
    const t = this.tipo();

    return this.registros().filter(c => {
      const byNome = !nomeTerm || c.nome.toLowerCase().includes(nomeTerm);
      const byId = !idTerm || String(c.id).includes(idTerm);
      const byPertence = p === 'Todos' || c.pertenceA === p;
      const byTipo = t === 'Todos' || c.tipo === t;
      return byNome && byId && byPertence && byTipo;
    });
  });

  pagina = computed(() => this.filtrados().slice(0, this.pageSize()));

  // ações
  copyId(id: number) {
    navigator.clipboard?.writeText(String(id));
  }
  edit(c: CampoCustomizado) { /* abrir dialog/rota */ }
  remove(c: CampoCustomizado) {
    this.registros.update(list => list.filter(x => x.id !== c.id));
  }
  add() { /* criar campo */ }

  // info topo direita
  get rangeText() {
    const total = this.filtrados().length;
    const end = Math.min(total, this.pageSize());
    return `Exibindo 1-${end} de ${total} resultados.`;
  }

  constructor(private dialog: MatDialog) {}

  openModal() {
    const dialogRef = this.dialog.open(CamposFormComponent, {
      width: '600px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Campo adicionado:', result);
      }
    });
  }

}
