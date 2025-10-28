export interface ActivityCompactRow {
  id: number;
  status: 'Concluída' | 'Atrasada' | 'Pendente';
  start: string | null;    // ISO
  duration: string | null; // "HH:MM:SS"
  type: string;            // task/call/meeting...
  title: string;           // assunto
  owner: string;           // responsável
}