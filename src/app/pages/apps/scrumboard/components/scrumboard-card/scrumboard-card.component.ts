import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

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



}
