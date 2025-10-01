import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { interval, Subject, of } from 'rxjs';
import { startWith, switchMap, takeUntil, catchError } from 'rxjs/operators';
import { EvolutionService, StatusSummary, InstanceStatus } from 'src/app/services/evo.service';

@Component({
  selector: 'vex-status-instance',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-instance.component.html',
  styleUrls: ['./status-instance.component.scss']
})
export class StatusInstanceComponent implements OnInit, OnDestroy {
  @Input() clientId = '58986005-5629-4b8e-a038-869d5b31b4bd';
  @Input() refreshMs = 30000;

  statusList: InstanceStatus[] = [];
  summary?: StatusSummary;
  statusAllError = '';

  private stopAll$ = new Subject<void>();

  constructor(private evo: EvolutionService) {}

  ngOnInit() { this.startStatusAllPolling(); }
  ngOnDestroy() { this.stopAll$.next(); this.stopAll$.complete(); }

  private startStatusAllPolling() {
    if (!this.clientId) return;
    interval(this.refreshMs).pipe(
      startWith(0),
      takeUntil(this.stopAll$),
      switchMap(() =>
        this.evo.statusAllDoCliente(this.clientId).pipe(
          catchError(err => {
            console.error('Falha ao buscar status do cliente', err);
            this.statusAllError = 'Falha ao buscar status das instâncias. Tentando novamente…';
            return of(null);
          })
        )
      )
    ).subscribe(res => {
      if (!res) return;
      this.statusAllError = '';
      this.statusList = res.results;
      this.summary = res.summary;
    });
  }

  labels: Record<string, string> = {
  open: 'Conectado no whatsapp',
  waiting: 'Aguardando conexão no whatsapp',
  close: 'close',
};

badgeClass(s: string): string {
  if (s === 'open' || s === 'Conectado no whatsapp')    return 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200';
  if (s === 'waiting' || s === 'Aguardando conexão no whatsapp') return 'bg-amber-100 text-amber-700 ring-1 ring-amber-200';
  return 'bg-rose-100 text-rose-700 ring-1 ring-rose-200';
}
}
