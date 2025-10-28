export type EventKind =
  | 'STAGE_CHANGED'
  | 'VALUE_CHANGED'
  | 'OWNER_CHANGED'
  | 'PROBABILITY_CHANGED'
  | 'STATUS_CHANGED'
  | 'CUSTOM_FIELD_CHANGED'
  | 'AUTOMATION_OK'
  | 'AUTOMATION_FAILED'
  | 'OTHER';

export interface StageRef { id: number; name?: string; }
export interface UserRef  { id: number; name?: string; avatar_url?: string; }

export interface DealHistoryDto {
  id: string;
  account: number;
  deal: number;
  user: UserRef | number;
  event_type: string;
  from_stage?: StageRef | number | null;
  to_stage?: StageRef | number | null;
  field_name?: string | null;
  before_data?: any;
  after_data?: any;
  description?: string | null;
  source: string;
  ip?: string | null;
  user_agent?: string | null;
  created_at: string;
  user_name: string
}

export interface DealHistoryUI {
  id: string;
  createdAt: string; // ISO
  eventKind: EventKind;
  fieldName?: string | null;
  fromStage?: StageRef | null;
  toStage?: StageRef | null;
  beforeData?: any;
  afterData?: any;
  description?: string | null;
  user?: UserRef | null;
  source?: string;
}