export type HistoryKind =
  | 'automation_failed'
  | 'automation_ok'
  | 'note'
  | 'email'
  | 'activity';

export interface DealHistory {
  id: string;
  accountId: number;
  dealId: number;
  userId: number;
  eventType: string;
  fromStageId: number | null;
  toStageId: number | null;
  fieldName: string | null;
  beforeData: unknown | null;
  afterData: unknown | null;
  description: string | null;
  source: string;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;  // ou Date se preferir
}
