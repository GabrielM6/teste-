import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'vex-scrumboard-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './scrumboard-card.component.html',
  styleUrl: './scrumboard-card.component.scss'
})
export class ScrumboardCardComponent {
  @Input() title!: string;
  @Input() origem!: string;
  @Input() responsavel!: string;
  @Input() telefone!: string;
  @Input() valor!: string;
  @Input() dataCriacao!: string;
  @Input() ultimaAtualizacao!: string;
  @Input() avatarUrl?: string;
  @Input() idCol?: number;
  @Input() cor?: string;
  @Input() pessoa!: string;

  constructor(private matIconRegistry: MatIconRegistry, private sanitizer: DomSanitizer) {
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



}
