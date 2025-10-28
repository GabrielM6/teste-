import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export type ActivityType   = 'call' | 'meeting' | 'email' | 'whatsapp' | 'task';
export type ActivityStatus = 'pending' | 'done' | 'canceled';

export interface ActivityCreatePayload {
  deal?: number;
  type: ActivityType;
  title: string;
  description?: string;
  due_at: string;      
  status: ActivityStatus;
  duration: string;
  person: number | null;
}

export interface ActivityUpdatePayload extends Partial<ActivityCreatePayload> {
  id: number;   
}

export interface ActivityModel {
  id: number;
  deal: number;
  deal_title: string;
  user: number;
  user_name: string;
  person: number;
  person_name: string;
  person_phone: string | null
  type: ActivityType | string;
  type_display: string;
  title: string;
  description?: string;
  started_at?: string;
  due_at: string;
  done_at: string | null;
  status: ActivityStatus | string;
  status_display: string;
  created_at: string;
  updated_at: string;
  duration: string;
}


@Injectable({ providedIn: 'root' })
export class ActivitiesService {
  private url = environment.apiUrl;
  private crm = environment.crm;

  constructor(private http: HttpClient) {}

  getActivities(status?: string): Observable<ActivityModel[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ActivityModel[]>(
      `${this.url}/${this.crm}/activities/`,
      { params }
    );
  }


  createActivityForDeal(dealId: number, data: Omit<ActivityCreatePayload, 'deal'>): Observable<ActivityModel> {
    return this.http.post<ActivityModel>(
      `${this.url}/${this.crm}/activities/`,
      data
    );
  }


  createActivityIndependent(data: Required<ActivityCreatePayload>): Observable<ActivityModel> {
    return this.http.post<ActivityModel>(
      `${this.url}/${this.crm}/activities/`,
      data
    );
  }

  updateActivity(data: ActivityUpdatePayload): Observable<ActivityModel> {
    return this.http.patch<ActivityModel>(
      `${this.url}/${this.crm}/activities/`,
      data
    );
  }

  list_people(): Observable<any>{
    return this.http.get(`${this.url}/${this.crm}/person/`)
  }
}
export const composeDueAt = (date: string, time: string) => `${date}T${time}:00`;
