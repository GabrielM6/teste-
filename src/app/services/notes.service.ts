import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';




const API_BASE_URL = environment.apiUrl;




export interface NotePayload {
  text: string;
}

export interface NoteModel extends NotePayload {
  id: number;
  deal: number;
  user: number;
  user_name: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})

export class NotesService {

  private url = environment.apiUrl;
  private crm = environment.crm;


  constructor(private http: HttpClient) { }

  getNotes(dealId: number): Observable<NoteModel[]> {
    return this.http.get<NoteModel[]>(
      `${this.url}/${this.crm}/deals/${dealId}/notes/`
    );
  }

  createNote(dealId: number, data: NotePayload): Observable<NoteModel> {
    return this.http.post<NoteModel>(
      `${this.url}/${this.crm}/deals/${dealId}/notes/`,
      data
    );
  }
}
