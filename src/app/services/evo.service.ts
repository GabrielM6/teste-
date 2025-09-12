// evolution.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export type State = 'open'|'close'|'unknown';
export interface StatusRaw { instance?: { state?: string }; state?: string; status?: string; connected?: boolean; }
export interface Instancia { id: number; nome: string; }

export type Normalized = 'open' | 'waiting' | 'close';

export interface InstanceStatus {
  nome: string;
  ok: boolean;
  status_code: number;
  normalized: Normalized;
  data?: any;
  error?: string;
}

export interface StatusSummary {
  total: number;
  open: number;
  waiting: number;
  fail: number;
}

export interface StatusAllResponse {
  client_id: string;
  results: InstanceStatus[];
  summary: StatusSummary;
}


@Injectable({ providedIn: 'root' })
export class EvolutionService {
  private base = 'http://localhost:8000/api'; 

  constructor(private http: HttpClient) {}

  listarInstancias(clienteId: string) {
    return this.http.get<{instancias: Instancia[]}>(`${this.base}/clientes/instancias/`);
  }

  qr(clienteId: string, nome: string): Observable<Blob> {
    const n = encodeURIComponent(nome);
    return this.http.get(`${this.base}/clientes/instancias/${n}/qr/`, { responseType: 'blob' });
  }

  status(clienteId: string, nome: string): Observable<StatusRaw> {
    const n = encodeURIComponent(nome);
    return this.http.get<StatusRaw>(`${this.base}/clientes/instancias/${n}/status/`)

  }
  // ... seus métodos existentes (listarInstancias, qr, status) ...

  statusAllDoCliente(clienteId: string): Observable<StatusAllResponse> {
    return this.http.get<StatusAllResponse>(
      `${this.base}/clientes/${clienteId}/instancias/status/`
    );
  }
}
