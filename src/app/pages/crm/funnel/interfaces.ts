import { Stage } from 'src/app/services/stage.service';

export interface PipelineVM {
  id: number;
  name: string;
  stages: Stage[];
  newStageName?: string;
}