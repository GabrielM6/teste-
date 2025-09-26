import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Account {
  id: number;
  name: string;
  trading_name?: string;
  company_name?: string;
  cnpj?: string;
  address_line?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContaService {
  private url = 'http://localhost:8000/api/account/';

  constructor(private http: HttpClient) {}



  getAccount(): Observable<Account> {
    return this.http.get<Account>(this.url);
  }

  updateAccount(dto: Partial<Account>): Observable<Account> {
    return this.http.patch<Account>(this.url, dto);
  }

}
