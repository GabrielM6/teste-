import { Component } from '@angular/core';
import { QrComponent } from 'src/app/layouts/components/qr/qr.component';
import { StatusInstanceComponent } from 'src/app/layouts/components/status-instance/status-instance.component';

@Component({
  selector: 'vex-config-instancias',
  standalone: true,
  imports: [StatusInstanceComponent, QrComponent],
  templateUrl: './config-instancias.component.html',
  styleUrl: './config-instancias.component.scss'
})
export class ConfigInstanciasComponent {

}
