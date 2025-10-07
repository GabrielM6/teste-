// evolution.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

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
  private base = environment.apiUrl; 
  private bot = environment.bot

  constructor(private http: HttpClient) {}

  listarInstancias() {
    return this.http.get<{instancias: Instancia[]}>(`${this.base}/${this.bot}/clientes/instancias/`);
  }

  qr(clienteId: string, nome: string): Observable<Blob> {
    const n = encodeURIComponent(nome);
    return this.http.get(`${this.base}/${this.bot}/clientes/instancias/${n}/qr/`, { responseType: 'blob' });
  }

  status(nome: string): Observable<StatusAllResponse> {
    const n = encodeURIComponent(nome);
    console.log(this.http.get<StatusAllResponse>(`${this.base}/${this.bot}/clientes/instancias/${n}/status/`))

    return this.http.get<StatusAllResponse>(`${this.base}/${this.bot}/clientes/instancias/${n}/status/`)
  }

  statusAllDoCliente(clienteId: string): Observable<StatusAllResponse> {
    return this.http.get<StatusAllResponse>(
      `${this.base}/${this.bot}/clientes/instancias/status/`
    );
  }
}
