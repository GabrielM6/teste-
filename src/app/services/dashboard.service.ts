import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/enviroment';


const API_BASE_URL = environment.apiUrl;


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

  private bot = environment.bot

  private toDayBoundaryISO(date: Date, isEnd = false): string {
  const local = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    isEnd ? 23 : 0,
    isEnd ? 59 : 0,
    isEnd ? 59 : 0,
    isEnd ? 999 : 0
  );
  const utc = new Date(local.getTime() + local.getTimezoneOffset() * 60000);
  return utc.toISOString();
}

  constructor(private http: HttpClient) {}

  fetchLeads(dateFilter: DateFilter): Observable<LeadsResponse> {
  let params = new HttpParams().set('preset', dateFilter.preset);

  if (dateFilter.preset === 'custom' && dateFilter.from && dateFilter.to) {
    params = params
      .set('from', this.toDayBoundaryISO(dateFilter.from, false))
      .set('to',   this.toDayBoundaryISO(dateFilter.to,   true));
  }
  return this.http.get<LeadsResponse>(`${API_BASE_URL}/${this.bot}/listarleads`, { params });
}

fetch(dateFilter: DateFilter, link: string): Observable<any> {
  let params = new HttpParams().set('preset', dateFilter.preset);

  if (dateFilter.preset === 'custom' && dateFilter.from && dateFilter.to) {
    params = params
      .set('from', this.toDayBoundaryISO(dateFilter.from, false))
      .set('to',   this.toDayBoundaryISO(dateFilter.to,   true));
  }
  return this.http.get<LeadsResponse>(`${API_BASE_URL}/${this.bot}/${link}`, { params });
}

fetchConversasIniciadas(dateFilter: DateFilter): Observable<any>{
  let params = new HttpParams().set('preset', dateFilter.preset);

  if (dateFilter.preset === 'custom' && dateFilter.from && dateFilter.to) {
    params = params
      .set('from', this.toDayBoundaryISO(dateFilter.from, false))
      .set('to',   this.toDayBoundaryISO(dateFilter.to,   true));
  }
  return this.http.get<{ current_value: number, previous_value: number, variacao: number }>(`${API_BASE_URL}/conversasiniciadas`, { params });
}

fetchLeadsQualificados(dateFilter: DateFilter): Observable<any> {
  let params = new HttpParams().set('preset', dateFilter.preset);

  if (dateFilter.preset === 'custom' && dateFilter.from && dateFilter.to) {
    params = params
      .set('from', this.toDayBoundaryISO(dateFilter.from, false))
      .set('to',   this.toDayBoundaryISO(dateFilter.to,   true));
  }
  return this.http.get<{ current_value: number, previous_value: number }>(`${API_BASE_URL}/leadsqualificados`, { params });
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
  getTotalAlice(filter?: { from?: string, to?: string }) {
    let params: any = {};
    if (filter?.from) params.from = filter.from;
    if (filter?.to) params.to = filter.to;
    return this.http.get<{ total: number }>('/api/contar_alice', { params });
}
}
