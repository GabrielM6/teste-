import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export interface history{
  account_id: number;          
  deal_id: number;            
  user_id: number;             
  event_type: string;          
  from_stage_id: number | null; 
  to_stage_id: number | null;  
  field_name: string | null;   
  before_data: unknown | null; 
  after_data: unknown | null; 
  description: string | null;  
  source: string;              
  ip: string | null;
  user_agent: string | null;   
  created_at: string; 
}

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private base = environment.apiUrl;
    private crm = environment.crm

  constructor(private http: HttpClient) { }

  listHistory(dealId: number): Observable<any>{
    return this.http.get(`${this.base}/${this.crm}/dealHistory/${dealId}/`);
  }
}
