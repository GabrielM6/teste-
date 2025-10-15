import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit
} from '@angular/core';
import {
  MatBottomSheet,
  MatBottomSheetModule
} from '@angular/material/bottom-sheet';
import { ShareBottomSheetComponent } from '../../share-bottom-sheet/share-bottom-sheet.component';
import { scaleInOutAnimation } from '@vex/animations/scale-in-out.animation';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgClass, NgIf } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { TooltipComponent } from '../tooltip/tooltip.component';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { DecimalPipe } from '@angular/common';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'vex-widget-quick-value-center',
  templateUrl: './widget-quick-value-center.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [scaleInOutAnimation,
    trigger('tooltipAnim', [
      transition(':enter', [
        style({ opacity: 0}),
        animate('500ms ease',
          style({ opacity: 1})
        )
      ]),
      transition(':leave', [
        style({ opacity: 1}),
        animate('500ms ease',
          style({ opacity: 0 })
        )
      ])
    ])
  ],
  standalone: true,
  imports: [
    NgClass,
    MatIconModule,
    NgIf,
    MatButtonModule,
    MatTooltipModule,
    MatBottomSheetModule, MatCardModule,
    TooltipComponent, DecimalPipe
  ]
})
export class WidgetQuickValueCenterComponent implements OnInit {
  @Input({ required: true }) icon!: string;
  @Input({ required: true }) value!: number;
  @Input({ required: true }) label!: string;
  @Input({ required: true }) change!: number;
  @Input({ required: true }) oldValue!: number;
  @Input({ required: true }) tooltip!: string;
  @Input({}) posicao!: 'cima' | 'baixo';
  


  @Input() helpText?: string;
  @Input() iconClass?: string;
  @Input() unit?: string;
  @Input() matToolTip?: string;



  showButton: boolean = false;

  constructor(private _bottomSheet: MatBottomSheet, private matIconRegistry: MatIconRegistry, private sanitizer: DomSanitizer) {
       const icons = [
        'Ativo 2',
      ];
  
        icons.forEach(icon => {
          this.matIconRegistry.addSvgIcon(
            icon,
            this.sanitizer.bypassSecurityTrustResourceUrl(`assets/img/icons/icons_dashboard/${icon}.svg`)
          );
        });
    }

  ngOnInit() {}

  openSheet() {
    this._bottomSheet.open(ShareBottomSheetComponent);
  }

  tooltipState = 'hidden';

}
