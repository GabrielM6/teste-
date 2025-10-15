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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { finalize } from 'rxjs';
import { DisableValidationComponent } from '../components/disable-validation/disable-validation.component';


interface PipelineVM {
  id: number;
  name: string;
  stages: Stage[];
  newStageName?: string;
}

@Component({
  selector: 'app-funnels',
  standalone: true,
  imports: [CommonModule, MatIconModule, HeaderComponent, MatDialogModule, FormsModule, DragDropModule, MatTooltipModule, ClipboardModule, MatSnackBarModule],
  templateUrl: './funil.component.html'
})
export class FunilComponent {   
  
  loading = false;

  trackByPipeline = (_: number, p: PipelineVM) => p.id;
  trackByStage = (_: number, s: Stage) => s.id;
  

  constructor(private dialog: MatDialog, private pipelineService: PipelineService, private stageService: StageService, private snack: MatSnackBar) {}
  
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
        this.pipelines = (data || []).sort((a, b) => a.id - b.id).map((p: any) => ({
          id: p.id,
          name: p.name,
          stages: [],
          newStageName: '',
          type: p.type,                 // ✅ preserve
          description: p.description,   // ✅ preserve
          visibility: p.visibility,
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

  refreshStages(p: PipelineVM) {
    this.stageService.getByPipeline(p.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(st => p.stages = st ?? []);
  }

  editarPipeline(pipeline: any) {
    const dialogRef = this.dialog.open(FunilFormComponent, {
      width: '500px',
      data: { pipeline } 
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPipelines()
      }
      
    });
  }

  excluirPipeline(pipelineId: number, pipelineName: string) {
    const ref = this.dialog.open(DisableValidationComponent, {
      data: {
      title: 'Excluir funil',
      message: `Tem certeza que deseja excluir o funil "${pipelineName}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      cancelText: 'Cancelar',
      icon: 'delete',
      color: 'warn'
    }
    })

    ref.afterClosed().subscribe(ok => {
      if(!ok) return
      this.loading = true
      this.pipelineService.deletePipeline(pipelineId).subscribe(() => {
        this.loadPipelines()
      });
    
    })
  }

  carregarPipelines() {    
    this.pipelineService.getPipelines().subscribe((data: any[]) => {
      this.pipelines = data;
    });
  }

  addStage(p: PipelineVM) {
    this.loading = true
    const name = (p.newStageName || '').trim();
    if (!name) return;

    this.stageService.create(p.id, { name }).pipe(finalize(() => this.loading = false)).subscribe(s => {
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

  editarStage(p: PipelineVM, stage: any) {
    const dialogRef = this.dialog.open(StageFormComponent, {
      width: '500px',
      data: { stage } 
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loading = true
        this.stageService.update(stage.id, result).subscribe(() => {
          this.refreshStages(p)
          this.snack.open('Etapa atualizada!','OK', { duration: 2000 });
        });
      }
    });
  }

  removeStage(p: PipelineVM, stage: Stage, stageName: string) {
    const ref = this.dialog.open(DisableValidationComponent, {
      data: {
      title: 'Excluir etapa',
      message: `Tem certeza que deseja excluir a etapa "${stageName}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      cancelText: 'Cancelar',
      icon: 'delete',
      color: 'warn'
    }
    })

    ref.afterClosed().subscribe(ok => {
      if(!ok) return
      this.loading = true
      this.stageService.delete(stage.id).pipe(finalize(() => this.loading = false)).subscribe(() => {
        p.stages = p.stages.filter(s => s.id !== stage.id);
      });
    
    })
  }

  onCopied(ok: boolean, label: string) {
    this.snack.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }


}
