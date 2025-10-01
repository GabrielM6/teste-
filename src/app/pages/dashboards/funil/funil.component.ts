import { Component } from '@angular/core';
import { CommonModule, } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HeaderComponent } from '../components/header/header.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FunilFormComponent } from '../components/funil-form/funil-form.component';
import { MatDialog } from '@angular/material/dialog';
import { PipelineService } from 'src/app/services/pipeline.service';
import { StageService, Stage } from 'src/app/services/stage.service';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { StageFormComponent } from '../components/stage-form/stage-form.component';

interface PipelineVM {
  id: number;
  name: string;
  stages: Stage[];
  newStageName?: string;
}

@Component({
  selector: 'app-funnels',
  standalone: true,
  imports: [CommonModule, MatIconModule, HeaderComponent, MatDialogModule, FormsModule, DragDropModule],
  templateUrl: './funil.component.html'
})
export class FunilComponent {   
  
  loading = false;
  

  constructor(private dialog: MatDialog, private pipelineService: PipelineService, private stageService: StageService) {}
  
    openModal = () => {
      const dialogRef = this.dialog.open(FunilFormComponent, {
        width: '600px'
      });
  
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.loadPipelines()
          
          console.log('Campo adicionado:', result);
        }
      });
    }

    pipelines: any[] = [];


  ngOnInit(): void {
    this.loadPipelines();
  }

  loadPipelines(): void {
    this.loading = true
  this.pipelineService.getPipelines(false).subscribe({
    next: (data) => {
      this.pipelines = (data || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        stages: [],
        newStageName: ''
      }),
    );

      this.pipelines.forEach((p) => {
        this.stageService.getByPipeline(p.id).subscribe({
          next: (st) => { p.stages = st ?? []; this.loading = false},
          
          error: (err) => console.error('Erro ao carregar stages do pipeline', p.id, err)
        });
      });
    },
    error: (err) => console.error('Erro ao carregar pipelines:', err)
  });
}

  editarPipeline(pipeline: any) {
    const dialogRef = this.dialog.open(FunilFormComponent, {
      width: '500px',
      data: { pipeline } 
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.pipelineService.updatePipeline(pipeline.id, result).subscribe(() => {
          this.carregarPipelines(); 
        });
      }
    });
  }

  excluirPipeline(pipelineId: number) {
    if (confirm('Tem certeza que deseja excluir este pipeline?')) {
      this.pipelineService.deletePipeline(pipelineId).subscribe(() => {
        this.carregarPipelines(); 
      });
    }
  }

  carregarPipelines() {    
    this.pipelineService.getPipelines().subscribe((data: any[]) => {
      this.pipelines = data;
    });
  }

  addStage(p: PipelineVM) {
  const name = (p.newStageName || '').trim();
  if (!name) return;

  this.stageService.create(p.id, { name }).subscribe(s => {
    p.stages = p.stages ?? [];
    p.stages.push(s); 
    p.newStageName = '';
  });
}

  drop(event: CdkDragDrop<Stage[]>, p: PipelineVM) {
    if (event.previousIndex === event.currentIndex) return;
    moveItemInArray(p.stages, event.previousIndex, event.currentIndex); 
    const ids = p.stages.map(s => s.id);
    this.stageService.reorder(p.id, ids).subscribe({
      error: () => this.loadPipelines()
    });
  }

  editarStage(stage: any) {
    const dialogRef = this.dialog.open(StageFormComponent, {
      width: '500px',
      data: { stage } 
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.stageService.update(stage.id, result).subscribe(() => {
          this.loadPipelines(); 
        });
      }
    });
  }

  removeStage(p: PipelineVM, stage: Stage) {
    this.stageService.delete(stage.id).subscribe(() => {
      p.stages = p.stages.filter(s => s.id !== stage.id);
    });
  }


}
