import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { EMPTY, Subject, timer } from 'rxjs';
import { switchMap, takeUntil, filter, catchError } from 'rxjs/operators';
import { EvolutionService, Instancia, State, StatusRaw } from 'src/app/services/evo.service';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-qr',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule],
  templateUrl: './qr.component.html',
})
export class QrComponent implements OnInit, OnDestroy {
  statusReady = false
  form: FormGroup;
  instancias: Instancia[] = [];
  qrUrl?: SafeUrl;
  status: 'idle'|'waiting'|'open'|'close' = 'idle';
  clientId: string = '58986005-5629-4b8e-a038-869d5b31b4bd';

  // subjects de controle
  private destroy$ = new Subject<void>();
  private qrRefreshStop$ = new Subject<void>();
  private statusStop$ = new Subject<void>();

  constructor(
    fb: FormBuilder,
    private qrService: EvolutionService,
    private san: DomSanitizer
  ) {
    this.form = fb.group({
      instancia: ['', [Validators.required]],
    });
  }

  ngOnInit() {
    this.carregarInstancias();
  }

  ngOnDestroy() {
    this.destroy$.next(); this.destroy$.complete();
    this.statusStop$.next(); this.statusStop$.complete();
    this.qrRefreshStop$.next(); this.qrRefreshStop$.complete();
  }

  carregarInstancias() {
    this.qrService.listarInstancias(this.clientId).subscribe({
      next: ({ instancias }) => {
        this.instancias = instancias;
        if (instancias.length) {
          const nome = instancias[0].nome;
          this.form.get('instancia')!.setValue(nome);

          this.startStatusPolling(this.clientId, nome);
        }
      },
      error: (err) => console.error('Falha ao listar instâncias', err),
    });
  }

  conectar() {
    if (this.form.invalid) return;

    const nome = this.form.value.instancia as string;
    this.status = 'waiting';
    this.qrUrl = undefined;

    this.qrService.qr(this.clientId, nome).subscribe({
      next: (blob) => {
        this.qrUrl = this.san.bypassSecurityTrustUrl(URL.createObjectURL(blob));

        this.startQrRefresh(this.clientId, nome);

        this.startStatusPolling(this.clientId, nome);
      },
      error: (err) => {
        console.error('Falha ao obter QR', err);
        this.status = 'close';
      }
    });
  }

  private startStatusPolling(clienteId: string, nome: string) {
    if (!clienteId || !nome) return;


    this.statusStop$.next();

    timer(0, 5000).pipe(
      takeUntil(this.destroy$),
      takeUntil(this.statusStop$),
      switchMap(() => this.qrService.status(clienteId, nome).pipe(
        catchError(err => { console.error('Falha status', err); return EMPTY; })
      ))
    ).subscribe((r: StatusRaw) => {
      if (!this.statusReady) this.statusReady = true;
      const st: State =
        (r?.instance?.state as State) ??
        (r?.state as State) ??
        (r?.status === 'connected' || r?.connected === true ? 'open' : 'close');

      if (st === 'open') {
        this.status = 'open';

        this.qrRefreshStop$.next();
        this.qrUrl = undefined; 
      } else {
        if (this.status !== 'waiting' && this.status !== 'open') {
          this.status = 'waiting'; 
        }
      }
    });
  }

  private startQrRefresh(clienteId: string, nome: string) {
    if (!clienteId || !nome) return;

    // reinicia o ciclo de refresh
    this.qrRefreshStop$.next();

    timer(30000, 30000).pipe(
      takeUntil(this.destroy$),
      takeUntil(this.qrRefreshStop$),
      filter(() => this.status !== 'open'),
      switchMap(() => this.qrService.qr(clienteId, nome))
    ).subscribe(blob => {
      this.qrUrl = this.san.bypassSecurityTrustUrl(URL.createObjectURL(blob));
    });
  }
}
