import { Component } from '@angular/core';
import { MatCard, MatCardModule } from '@angular/material/card';
import { Input } from '@angular/core';
import { MatTooltipModule } from "@angular/material/tooltip";

@Component({
  selector: 'vex-tooltip',
  standalone: true,
  imports: [MatCardModule, MatTooltipModule],
  templateUrl: './tooltip.component.html',
  styleUrl: './tooltip.component.scss'
})
export class TooltipComponent {
    @Input({ required: true }) value!: string;
    @Input({ required: true }) change!: string;
    @Input({ required: true }) oldValue!: string;
    @Input({ required: true }) tooltip!: string;
    @Input({}) posicao!: 'cima' | 'baixo';





}
