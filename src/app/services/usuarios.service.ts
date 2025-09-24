import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  cellphone?: string;
  cpf?: string;
  birth_date?: string; // "YYYY-MM-DD"
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private url = 'http://localhost:8000/api/me/';

  constructor(private http: HttpClient) {}



  getMe(): Observable<User> {
    return this.http.get<User>(this.url);
  }

  updateMe(dto: Partial<User>): Observable<User> {
    return this.http.patch<User>(this.url, dto);
  }

  updateMeWithFile(formData: FormData): Observable<User> {
    return this.http.patch<User>(this.url, formData);
  }
}
