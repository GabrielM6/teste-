export interface ActivityRow {
  id: number;
  subject: string;
  owner: string;
  comment?: string;
  deal?: string | number | null;
  person?: string | null;
  person_phone?: string | null
  company?: string;
  start?: string;
  duration?: string | null;
  due?: string | null;
  finishedAt?: string | null;
}