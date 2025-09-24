import { Component, OnDestroy, OnInit, EventEmitter, Output } from '@angular/core';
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
  @Output() loadingChange = new EventEmitter<boolean>();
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
  private loading = false

 ngOnInit() {
  this.carregarInstancias();
}

  ngOnDestroy() {
    this.destroy$.next(); this.destroy$.complete();
    this.statusStop$.next(); this.statusStop$.complete();
    this.qrRefreshStop$.next(); this.qrRefreshStop$.complete();
  }

  carregarInstancias() {
  this.loading = true;
  this.loadingChange.emit(this.loading);
  this.qrService.listarInstancias().subscribe({
    next: ({ instancias }) => {
      this.instancias = instancias;
      if (instancias.length) {
        const nome = instancias[0].nome;
        this.form.get('instancia')!.setValue(nome);

        this.startStatusPolling(this.clientId, nome);

        this.statusReady = true;       // ✅ libera botão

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
  this.statusStop$.next(); // sinaliza parada

  setTimeout(() => { 
    timer(0, 5000).pipe(
      takeUntil(this.destroy$),
      takeUntil(this.statusStop$),
      switchMap(() => this.qrService.status(nome).pipe(
        catchError(err => { 
          console.error('Falha status', err); 
          return EMPTY; 
        })
      ))
    ).subscribe(res => {
      if (!res) return;

      this.statusAllError = '';
      this.summary = res.summary;

      // 🔹 Se results for array, usa direto. Se for objeto, embrulha em array.
      this.statusList = Array.isArray(res.results) ? res.results : [res.results];

      // 🔹 Pega status da instância atual
      const atual = this.statusList.find(r => r.nome === nome) ?? this.statusList[0];

      if (atual) {
        const prox = atual.normalized as ('open'|'waiting'|'close');

        if (this.status !== prox) {
          this.status = prox;

          if (prox === 'open') {
            // parar refresh de QR e ocultar QR
            this.qrRefreshStop$.next();
            this.qrUrl = undefined;
          }
        }
      }
        this.loading = false;
        this.loadingChange.emit(this.loading);

      // console.log('status:', this.status, this.statusList);
    });
  }, 50);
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
