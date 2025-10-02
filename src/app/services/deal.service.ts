import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export interface NestedEmail { id?: number; email: string; label?: string; is_primary?: boolean; }
export interface NestedPhone { id?: number; phone: string; label?: string; is_primary?: boolean; is_whatsapp?: boolean; }

export interface DealPayload {
  title: string;
  description?: string;
  observation?: string;
  reference?: string;
  amount?: string;
  probability?: number;
  temperature?: number;
  started_at?: string | null;
  expected_close_at?: string | null;
  pipeline_id: number;
  stage_id: number;
  owner_id: number;
  person: {
    id?: number;
    name: string;
    cpf?: string;
    lgpd_declaration_accepted?: boolean;
    observation?: string;
    emails?: NestedEmail[];
    phones?: NestedPhone[];
  };
}

@Injectable({ providedIn: 'root' })
export class DealService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // CRUD Deals
  listDeals(filters?: { owner_id?: number; pipeline_id?: number; stage_id?: number; q?: string; page?: number }): Observable<any> {
    let params = new HttpParams();
    if (filters) Object.entries(filters).forEach(([k, v]) => { if (v !== undefined && v !== null) params = params.set(k, String(v)); });
    return this.http.get(`${this.base}/deals/`, { params });
  }
  getDeal(id: number): Observable<any> { return this.http.get(`${this.base}/deals/${id}/`); }
  createDeal(payload: DealPayload): Observable<any> { return this.http.post(`${this.base}/deals/`, payload); }
  updateDeal(id: number, payload: DealPayload): Observable<any> { return this.http.put(`${this.base}/deals/${id}/`, payload); }
  patchDeal(id: number, payload: Partial<DealPayload>): Observable<any> { return this.http.patch(`${this.base}/deals/${id}/`, payload); }
  deleteDeal(id: number): Observable<any> { return this.http.delete(`${this.base}/deals/${id}/`); }

  // Auxiliares para selects
  listUsers(): Observable<any> { return this.http.get(`${this.base}/users/`); }
  listPipelines(): Observable<any> { return this.http.get(`${this.base}/pipelines/`); }
  listStages(pipeline_id?: number): Observable<any> {
    let params = new HttpParams();
    if (pipeline_id) params = params.set('pipeline_id', String(pipeline_id));
    return this.http.get(`${this.base}/stages/`, { params });
  }
  moveDeal(id: number, stage_id: number) {
    return this.http.patch(`${this.base}/deals/${id}/move/`, { stage_id });
}
}

