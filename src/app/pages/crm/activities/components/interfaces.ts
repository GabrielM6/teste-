export interface ActivityFormValue {
  subject: string;
  description?: string;
  date: string;
  time: string;
  duration: number;
  typeId?: string;
  ownerId?: string;
  reminder?: string;
  dealId?: string;
  companyId?: string;
  personId?: string;
  attendeesIds: string[];
}

export type Option = { id: string; label: string };
