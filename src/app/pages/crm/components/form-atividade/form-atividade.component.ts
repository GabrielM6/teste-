import {
  Component, ElementRef, EventEmitter, HostListener, Input, Output,
  SimpleChanges, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivitiesService, ActivityType, ActivityStatus, ActivityModel } from 'src/app/services/activities.service';
import { DealService } from 'src/app/services/deal.service';
import { OnInit } from '@angular/core';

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

type Option = { id: string; label: string };

@Component({
  selector: 'vex-form-atividade',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-atividade.component.html',
  styleUrl: './form-atividade.component.scss'
})
export class FormAtividadeComponent implements OnInit {
  @Input() open = false;
  @Input() title = 'Adicionar atividade';
  @Input() editMode = false;            // cria x edita
  @Input() activityId?: number;         // id da atividade a editar
  @Output() updated = new EventEmitter<ActivityModel>();

  @Input() typeOptions: Option[] = [];
  @Input() ownerOptions: Option[] = [];
  @Input() dealOptions: Option[] = [];
  @Input() companyOptions: Option[] = [];
  @Input() personOptions: Option[] = [];
  @Input() attendeeOptions: Option[] = [];

  @Input() initialValue?: Partial<ActivityFormValue>;

  @Input() mode: 'deal' | 'independent' = 'deal';

  @Input() dealId?: number;

  @Output() closed = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<void>();
  @Output() saved = new EventEmitter<ActivityFormValue>();
  @Output() created = new EventEmitter<ActivityModel>();

  @ViewChild('subjectInput') subjectInput!: ElementRef<HTMLInputElement>;

  deals: any[]=[]
  users: any[] = [];
  people: any[] = []
  loading = false;


  form: FormGroup<{
    subject: FormControl<string>,
    description: FormControl<string>,
    date: FormControl<string>,
    time: FormControl<string>,
    duration: FormControl<number>,
    typeId: FormControl<string>,
    ownerId: FormControl<string>,
    reminder: FormControl<string>,
    dealId: FormControl<string>,
    companyId: FormControl<string>,
    personId: FormControl<string>,
    attendeesIds: FormControl<string[]>,
  }>;

  error: string | null = null;

  constructor(private fb: FormBuilder, private activities: ActivitiesService, private apiDeal: DealService) {
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const isoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    this.form = this.fb.nonNullable.group({
      subject: this.fb.nonNullable.control('', { validators: [Validators.required, Validators.maxLength(200)] }),
      description: this.fb.nonNullable.control(''),
      date: this.fb.nonNullable.control(isoDate),
      time: this.fb.nonNullable.control(time),
      duration: this.fb.nonNullable.control(60),
      typeId: this.fb.nonNullable.control(''),
      ownerId: this.fb.nonNullable.control<string>(''),
      reminder: this.fb.nonNullable.control('none'),
      dealId: this.fb.nonNullable.control(''),
      companyId: this.fb.nonNullable.control(''),
      personId: this.fb.nonNullable.control(''),
      attendeesIds: this.fb.nonNullable.control<string[]>([]),
    });
  }

  ngOnInit(): void {
    this.apiDeal.listUsers().subscribe(v => {
      
      this.users = (v || []).map((u: any) => ({
        id: String(u.id),
        name: u.name
      }));

      if (this.editMode && this.initialValue?.ownerId) {
        this.form.patchValue({ ownerId: this.initialValue.ownerId }, { emitEvent: false });
      }
    });

    this.apiDeal.listDeals().subscribe(v => this.deals = v)
    this.activities.list_people().subscribe(v => this.people = v)
}

  ngOnChanges(ch: SimpleChanges): void {
    if (this.initialValue) {
      this.form.patchValue({
        subject: this.initialValue.subject ?? this.form.value.subject,
        description: this.initialValue.description ?? this.form.value.description,
        date: this.initialValue.date ?? this.form.value.date,
        time: this.initialValue.time ?? this.form.value.time,
        duration: this.initialValue.duration ?? this.form.value.duration,
        typeId: this.initialValue.typeId ?? this.form.value.typeId,
        ownerId: this.initialValue.ownerId ?? this.form.value.ownerId,
        reminder: this.initialValue.reminder ?? this.form.value.reminder,
        dealId: this.initialValue.dealId ?? this.form.value.dealId,
        companyId: this.initialValue.companyId ?? this.form.value.companyId,
        personId: this.initialValue.personId ?? this.form.value.personId,
        attendeesIds: this.initialValue.attendeesIds ?? this.form.value.attendeesIds,
      }, { emitEvent: false });
    }

    if (this.open) {
      setTimeout(() => this.subjectInput?.nativeElement.focus(), 0);
    }
  }

  @HostListener('document:keydown.escape') onEsc() {
    if (this.open) this.close();
  }

  get f() { return this.form.controls; }

  private composeStart(date: string, time: string) {
  // Se quiser cravar fuso de Brasília:
  return `${date}T${time}:00-03:00`;
  // ou, se já ajustou no backend e prefere UTC do navegador:
  // return new Date(`${date}T${time}:00`).toISOString();
}

  private mapFormToPayload() {
    const v = this.form.getRawValue();
    return {
      type: (v.typeId || 'task') as ActivityType,
      title: v.subject,
      description: v.description || '',
      started_at: this.composeStart(v.date, v.time),
      duration: this.convertMinutestoTimeString(v.duration),
      status: 'pending' as ActivityStatus,
      dealFromForm: v.dealId ? Number(v.dealId) : undefined,
      ownerId: v.ownerId
    };
  }

  convertMinutestoTimeString(minutes: number){
    if (!minutes) return '00:00:00';
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
  }

  save() {
    const v = this.form.getRawValue();
    const payload = this.mapFormToPayload();
    const personId = v.personId ? Number(v.personId) : null;
    const userId = v.ownerId ? Number(v.ownerId) : undefined;
    const body: any = {
      type: payload.type,
      title: payload.title,
      description: payload.description,
      started_at: payload.started_at,
      status: payload.status,
      duration: payload.duration,
      user: userId,
      ...(v.dealId ? { deal: Number(v.dealId) } : {}),
      ...(personId ? { person: personId } : { person: null }),
    };

    if (this.editMode && this.activityId) {
      // === UPDATE ===
      this.activities.updateActivity({ id: this.activityId, ...body }).subscribe({
        next: (updated) => {
          this.loading = false;
          this.updated.emit(updated);
          this.close();
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.error || 'Erro ao atualizar atividade.';
        }
      });
    } else {
      // === CREATE ===
      this.activities.createActivityIndependent(body).subscribe({
        next: (created) => {
          this.loading = false;
          this.created.emit(created);
          this.close();
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.error || 'Erro ao criar atividade.';
        }
      });
    }
  }


  close() { this.closed.emit(); }

  remove() { this.deleted.emit(); }
}
