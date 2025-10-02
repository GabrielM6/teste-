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
  birth_date?: string; // "YYYY-MM-DD"
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private url = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUsuario(id: number): Observable<User> {
    return this.http.get<User>(`${this.url}/usuarios/?id=${id}`);
  }

  updateUsuario(id: number, data: any): Observable<User>{
    return this.http.patch<User>(`${this.url}/usuarios/`, { id, ...data });
  }

  deleteUsuario(id: number): Observable<any> {
    return this.http.request('DELETE', `${this.url}/usuarios/`, { body: { id } });
  }

  getUsuarios(): Observable<User[]> {
    return this.http.get<User[]>(`${this.url}/usuarios/`);
  }


  create(data: any): Observable<User>{
    return this.http.post<User>(`${this.url}/usuarios/`, data)
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.url}/me`);
  }

  updateMe(dto: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.url}/me`, dto);
  }

  updateMeWithFile(formData: FormData): Observable<User> {
    return this.http.patch<User>(`${this.url}/me`, formData);
  }

  updateUsuarioWithFile(id: number, fd: FormData): Observable<User> {
  fd.append('id', String(id));
  return this.http.patch<User>(`${this.url}/usuarios`, fd);
}
}
