import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';


const API_BASE_URL = 'http://localhost:8000/';

export interface MetricsResponse {
  // Volume
  leadsQualificados: {
    current: number
    previous: number
    change: number
  }
  conversasIniciadas: {
    current: number
    previous: number
    change: number
  }
  reunioesRealizadas: {
    current: number
    previous: number
    change: number
  }
  reunioesAgendadas: {
    current: number
    previous: number
    change: number
  }
  // Conversão
  percentualAgendamento: {
    current: number
    previous: number
    change: number
  }
  percentualShowRate: {
    current: number
    previous: number
    change: number
  }
  percentualConversaoFinal: {
    current: number
    previous: number
    change: number
  }
  // Velocidade & Qualidade
  tempoMedioResposta: {
    current: number
    previous: number
    change: number
    unidade: 'horas' | 'minutos'
  }
  tempoMedioFechamento: {
    current: number
    previous: number
    change: number
    unidade: 'horas' | 'dias'
  }
  taxaLeadsPerdidos: {
    current: number
    previous: number
    change: number
  }
  period: {
    from: string
    to: string
    preset: string
  }
}

export interface Lead {
  telefone: string
  nome: string
  email: string
  instancia: string
  id_oportunidade: string
  status: string
  data_criacao: string
  data_atualizacao: string
  ultima_mensagem?: string
  ultima_interacao_origem?: string
  status_qualificacao?: string
  follow?: string
  tentativas_follow: number
  confirmado_agendamento: boolean
  compareceu_agendamento: boolean
  data_criacao_formatted: string
  data_atualizacao_formatted: string
  link: string
}

export interface LeadsResponse {
  data: Lead[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type PresetType = 'last1h' | 'last3h' | 'last6h' | 'last12h' | 'today' | 'yesterday' | 'last7d' | 'custom' | 'total'

export interface DateFilter {
  preset: PresetType;
  from?: Date;
  to?: Date;
}

export interface Order {
  nome: string;
  telefone: number;
  id_oportunidade: string;
  follow: any;
  status_qualificacao: string;
  status: string;
  acao: string;
  email: string;
  instancia: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private http: HttpClient) {}

  fetchMetrics(dateFilter: DateFilter): Observable<MetricsResponse> {
    let params = new HttpParams().set('preset', dateFilter.preset);

    if (dateFilter.preset === 'custom' && dateFilter.from && dateFilter.to) {
      params = params
        .set('from', dateFilter.from.toISOString())
        .set('to', dateFilter.to.toISOString());
    }

    return this.http.get<MetricsResponse>(`${API_BASE_URL}/metrics`, {
      params
    });
  }

  fetchLeads(dateFilter: DateFilter): Observable<LeadsResponse> {
    return this.http.get<LeadsResponse>(`${API_BASE_URL}/leads`, {
    });
  }

  fetchChats(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/alicis-chats`, {
    });
  }

  fetchMessages(conversationId: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/alicis-get-messages`, {
      params: { id: conversationId }
    });
  }
}
