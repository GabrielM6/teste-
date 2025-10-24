import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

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
export class AccountService {
  private url = environment.apiUrl;
  private crm = environment.crm

  constructor(private http: HttpClient) {}



  getAccount(): Observable<Account> {
    return this.http.get<Account>(`${this.url}/${this.crm}/account/`);
  }

  updateAccount(dto: Partial<Account>): Observable<Account> {
    return this.http.patch<Account>(`${this.url}/${this.crm}/account/`, dto);
  }

}
