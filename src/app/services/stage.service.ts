// src/app/services/stage.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';

export interface Stage {
  id: number;
  name: string;
  description?: string;
  color?: string;
  allow_won_deal?: boolean | null;
  allow_lost_deal?: boolean | null;
  position: number;
}

@Injectable({ providedIn: 'root' })
export class StageService {
  private base = environment.apiUrl;
  private crm = environment.crm

  constructor(private http: HttpClient) {}

  getByPipeline(pipelineId: number) {
    return this.http.get<Stage[]>(`${this.base}/${this.crm}/stages/?pipeline_id=${pipelineId}`);
  }
  create(pipelineId: number, dto: { name: string; description?: string; color?: string }) {
    return this.http.post<Stage>(`${this.base}/${this.crm}/stages/`, { pipeline_id: pipelineId, ...dto });
  }
  update(id: number, dto: Partial<Stage>) {
    return this.http.patch<Stage>(`${this.base}/${this.crm}/stages/`, { id, ...dto });
  }
  delete(id: number) {
    return this.http.delete<void>(`${this.base}/${this.crm}/stages/`, { body: { id } });
  }
  reorder(pipelineId: number, orderedIds: number[]) {
    return this.http.patch(`${this.base}/${this.crm}/pipelines/${pipelineId}/stages/reorder/`, { ordered_ids: orderedIds });
  }
}
