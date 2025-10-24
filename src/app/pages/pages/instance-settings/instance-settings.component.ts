import { Component } from '@angular/core';
import { QrComponent } from 'src/app/pages/pages/instance-settings/components/qr/qr.component';
import { StatusInstanceComponent } from 'src/app/pages/pages/instance-settings/components/status-instance/status-instance.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'vex-config-instancias',
  standalone: true,
  imports: [StatusInstanceComponent, QrComponent, CommonModule],
  templateUrl: './instance-settings.component.html',
  styleUrl: './instance-settings.component.scss'
})
export class ConfigInstanciasComponent {

  loadingPai = false;

  onLoadingChange(novoValor: boolean) {
    this.loadingPai = novoValor;
    console.log('loading do filho atualizado no pai:', novoValor);
  }
}
