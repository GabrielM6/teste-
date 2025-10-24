import { Component } from '@angular/core';
import { StatusInstanceComponent } from 'src/app/pages/pages/instance-settings/components/status-instance/status-instance.component';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { NgIf } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { AccountService } from 'src/app/services/account.service';
import { finalize } from 'rxjs/operators';
import { ClipboardModule } from '@angular/cdk/clipboard';




@Component({
  selector: 'vex-account-settings',
  standalone: true,
  imports: [FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    NgIf,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    MatCheckboxModule,
    StatusInstanceComponent, RouterModule, MatSelectModule, ClipboardModule],
  templateUrl: './account-settings.component.html',
  styleUrl: './account-settings.component.scss'
})
export class ConfigContaComponent {
  form!: FormGroup;
  loading = false
  
  constructor(private fb: FormBuilder, private account: AccountService, private snackBar: MatSnackBar) {}
  
  ngOnInit() {
    this.loading = true
    this.form = this.fb.group({
      id: [{ value: '', disabled: true }],
      name: [''],
      trading_name: [''], 
      company_name: [''],
      cnpj: [''],
      address_line: [''],
    });
  
    this.account.getAccount().subscribe((acc: any) => {
  
      this.form.patchValue({
        id:                 acc.id ?? '',
        name:               acc.name ?? '',
        trading_name:       acc.trading_name ?? '',
        company_name:       acc.company_name ?? '',
        cnpj:               acc.cnpj ?? '',
        address_line:       acc.address_line ?? '',
      });
      this.loading = false
    });
      
  }
  
  private toast(msg: string) {
    this.snackBar.open(msg, 'OK', {
      duration: 4000,
      verticalPosition: 'top',
      horizontalPosition: 'end',
    });
  }
  
  save() {
    this.loading = true;

    const dto = this.form.getRawValue();
    delete (dto as any).id;

    this.account.updateAccount(dto)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => this.toast('Conta atualizada com sucesso!'),
        error: () => this.toast('Erro ao atualizar conta.'),
    });
      
  }

  onCopied(ok: boolean, label: string) {
    this.snackBar.open(
      ok ? `${label} copiado!` : `Não foi possível copiar`,
      'OK',
      { duration: 2000 }
    );
  }

}
