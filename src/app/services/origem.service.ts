import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export interface Origin {
  id: number;
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrigemService {
  private url = environment.apiUrl;
  private crm = environment.crm

  constructor(private http: HttpClient) {}

  getOrigin(id: number): Observable<Origin> {
    return this.http.get<Origin>(`${this.url}/${this.crm}/origins/?id=${id}`);
  }

  updateOrigin(id: number, data: any): Observable<Origin>{
    return this.http.patch<Origin>(`${this.url}/${this.crm}/origins/`, { id, ...data });
  }

  deleteOrigin(id: number): Observable<any> {
    return this.http.request('DELETE', `${this.url}/${this.crm}/origins/`, { body: { id } });
  }

  getOrigins(): Observable<Origin[]> {
    return this.http.get<Origin[]>(`${this.url}/${this.crm}/origins/`);
  }


  createOrigin(data: any): Observable<Origin>{
    return this.http.post<Origin>(`${this.url}/${this.crm}/origins/`, data)
  }
}
