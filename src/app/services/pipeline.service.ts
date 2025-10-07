import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class PipelineService {
  private crm = environment.crm
  private apiUrl = `${environment.apiUrl}/${this.crm}/pipelines/`;

  constructor(private http: HttpClient) {}

  getPipelines(includeStages = true): Observable<any[]> {
    const qs = includeStages ? '?include=stages' : '';
    return this.http.get<any[]>(`${this.apiUrl}${qs}`);
  }

  getPipeline(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}?id=${id}`);
  }

  createPipeline(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updatePipeline(id: number, data: any): Observable<any> {
    return this.http.patch<any>(this.apiUrl, { id, ...data });
  }

  deletePipeline(id: number): Observable<any> {
    return this.http.request('DELETE', this.apiUrl, { body: { id } });
  }
}
