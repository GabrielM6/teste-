import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  cellphone?: string;
  cpf?: string;
  birth_date?: string;
  conta_trading_name?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private url = environment.apiUrl;
  private crm = environment.crm

  constructor(private http: HttpClient) {}

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.url}/${this.crm}/usuarios/?id=${id}`);
  }

  updateUser(id: number, data: any): Observable<User>{
    return this.http.patch<User>(`${this.url}/${this.crm}/usuarios/`, { id, ...data });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.request('DELETE', `${this.url}/${this.crm}/usuarios/`, { body: { id } });
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.url}/${this.crm}/usuarios/`);
  }


  create(data: any): Observable<User>{
    return this.http.post<User>(`${this.url}/${this.crm}/usuarios/`, data)
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.url}/${this.crm}/me/`);
  }

  updateMe(dto: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.url}/${this.crm}/me/`, dto);
  }

  updateMeWithFile(formData: FormData): Observable<User> {
    return this.http.patch<User>(`${this.url}/${this.crm}/me/`, formData);
  }

  updateUserWithFile(id: number, fd: FormData): Observable<User> {
    fd.append('id', String(id));
    return this.http.patch<User>(`${this.url}/${this.crm}/usuarios/`, fd);
  }
}
