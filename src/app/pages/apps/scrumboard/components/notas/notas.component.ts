import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotesService, NoteModel } from 'src/app/services/notes.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';


const Size = Quill.import('attributors/style/size');
Size.whitelist = ['8px', '9px', '10px', '11px', '12px', '14px', '18px', '24px', '36px'];
Quill.register(Size, true);

@Component({
  selector: 'vex-notas',
  standalone: true,
  imports: [CommonModule, FormsModule, QuillModule],
  templateUrl: './notas.component.html',
  styleUrls: ['./notas.component.scss']
})
export class NotasComponent implements OnChanges {

  @Input() open = false;
  @Input() dealId!: number;
  @Output() closed = new EventEmitter<void>();

  notes: NoteModel[] = [];
  loading = false;
  newOpen = false;
  draft: string = '';
  saving = false;
  error: string | null = null;


  constructor(private api: NotesService, private sanitizer: DomSanitizer) {}

  modules = {
    toolbar: {
      container: [
        // Básico
        ['bold', 'italic', 'underline', 'blockquote'],
        // Tamanho da fonte (exibe "13" etc.)
        [{ size: ['8px','9px','10px','11px','12px','14px','18px','24px','36px'] }],
        // Links / Imagens
        ['link'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ align: [] }],
        // Cor do texto e fundo (o "T")
        [{ color: [] }, { background: [] }],
        // Link extra + imagem (como na sua captura)
        ['link', 'image'],
        // Botões customizados
        ['mic', 'mentionbtn'],
        // Limpar formatação (opcional)
        ['clean']
      ],
      handlers: {
        customSize: function () {
          const quill = (this as any).quill;
          const cur = quill.getFormat()?.size || '';
          const def = typeof cur === 'string' ? cur.replace(/[^0-9.]/g, '') : '14';
          const input = window.prompt('Tamanho da fonte (px):', def || '14');
          if (!input) return;

          const n = Number(input);
          if (!Number.isFinite(n) || n < 8 || n > 72) {
            alert('Informe um número entre 8 e 72.');
            return;
          }
          quill.format('size', `${n}px`);}}
    }
  }

  ngOnChanges() {
    if (this.open && this.dealId) this.fetch();
  }

  fetch() {
    this.loading = true;
    this.api.getNotes(this.dealId).subscribe({
      next: (list) => { this.notes = list; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  toggleNew() {
    this.newOpen = !this.newOpen;
    if (!this.newOpen) {
      this.draft = '';
      this.error = null;
    }
  }

  saveNote() {
    if (!this.draft.trim()) return;
    this.saving = true;
    this.error = null;

    this.api.createNote(this.dealId, { text: this.draft }).subscribe({
      next: (created) => {
        this.saving = false;
        this.notes = [created, ...this.notes];
        this.toggleNew();
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error || 'Não foi possível salvar a nota.';
      }
    });
  }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(DOMPurify.sanitize(html ?? ''));
  }

  close() {
    this.closed.emit();
  }
}
