export type FieldType =
  | 'Texto'
  | 'Número'
  | 'Data'
  | 'Única escolha'
  | 'Múltipla escolha'
  | 'Booleano';

export interface CustomField {
  id: number;
  nome: string;
  pertenceA: 'Oportunidades' | 'Contatos' | 'Empresas' | 'Atividades' | 'Negócios';
  tipo: FieldType;
  valores?: string[];   // opções para escolha única/múltipla
}