import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { EMPTY, Subject, timer } from 'rxjs';
import { switchMap, takeUntil, filter, catchError } from 'rxjs/operators';
import { EvolutionService, Instancia, StatusSummary, InstanceStatus } from 'src/app/services/evo.service';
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
  status!: 'idle'|'waiting'|'open'|'close';
  clientId: string = '';
  statusList: InstanceStatus[] = [];
  summary?: StatusSummary;
  statusAllError = '';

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
    this.qrService.listarInstancias().subscribe({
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

    this.statusStop$.next();         // sinaliza parada
    setTimeout(() => {               // dá um "respiro" p/ resposta terminar
      timer(0, 5000).pipe(
        takeUntil(this.destroy$),
        takeUntil(this.statusStop$),
        switchMap(() => this.qrService.status(nome).pipe(
          catchError(err => { console.error('Falha status', err); return EMPTY; })
        ))
    ).subscribe(res => {
      if (!res) return;
      this.statusAllError = '';
      this.statusList = res.results;
      this.summary = res.summary;
      console.log(this.statusList)})
  },50);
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
