import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HeaderComponent } from '../components/header/header.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FunilFormComponent } from '../components/funil-form/funil-form.component';
import { MatDialog } from '@angular/material/dialog';

interface Stage {
  id: number;
  name: string;
  description?: string;
}

interface Funnel {
  id: number;
  name: string;
  stages: Stage[];
}

@Component({
  selector: 'app-funnels',
  standalone: true,
  imports: [CommonModule, MatIconModule, HeaderComponent, MatDialogModule],
  templateUrl: './funil.component.html'
})
export class FunilComponent {              
  funnels: Funnel[] = [
    {
      id: 1,
      name: 'Corporate',
      stages: [
        { id: 1, name: 'Parceiros/ Op Est' },
        { id: 2, name: 'Novos' },
        { id: 3, name: 'Abertura' },
        { id: 4, name: 'Qualificados' },
        { id: 5, name: 'Documentação' },
        { id: 6, name: 'Cadastrar' },
        { id: 7, name: 'Análise' }
      ]
    },
    {
      id: 2,
      name: 'Administrativo - Corporate',
      stages: [{ id: 1, name: 'Operações estruturadas' }]
    },
    {
      id: 3,
      name: 'Administrativo - Consórcio',
      stages: [
        { id: 1, name: 'Emissão da simulação' },
        { id: 2, name: 'Emissão do contrato' },
        { id: 3, name: 'Etapa de pagamento' },
        { id: 4, name: 'Aguardando assinatura do contrato' },
        { id: 5, name: 'Aprovação da Administradora' }
      ]
    },
    {
      id: 4,
      name: 'Vendas - Consórcio',
      stages: [
        { id: 1, name: '1ª Reunião' },
        { id: 2, name: '2ª Reunião' },
        { id: 3, name: 'Contorno de objeções' },
        { id: 4, name: 'Green flag' },
        { id: 5, name: 'Documentação' }
      ]
    }
  ];

  constructor(private dialog: MatDialog) {}
  
    openModal = () => {
      const dialogRef = this.dialog.open(FunilFormComponent, {
        width: '600px'
      });
  
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          console.log('Campo adicionado:', result);
        }
      });
    }

}
