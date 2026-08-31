import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';
import { AccountApiService } from '../../../core/services/account-api.service';

@Component({
  selector: 'app-create-account-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Abrir nova conta</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Moeda</mat-label>
          <mat-select formControlName="currency">
            <mat-option value="BRL">BRL - Real Brasileiro</mat-option>
            <mat-option value="USD">USD - Dólar Americano</mat-option>
            <mat-option value="EUR">EUR - Euro</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="loading">
        {{ loading ? 'Criando...' : 'Criar conta' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `.full-width { width: 100%; }`,
})
export class CreateAccountDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly accountApi = inject(AccountApiService);
  private readonly authService = inject(AuthService);
  private readonly dialogRef = inject(MatDialogRef<CreateAccountDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  loading = false;

  readonly form = this.fb.nonNullable.group({
    currency: ['BRL'],
  });

  onSubmit(): void {
    this.loading = true;
    this.accountApi.create({ currency: this.form.value.currency }).subscribe({
      next: (account) => {
        if (!this.authService.accountId()) {
          this.authService.setAccountId(account.id);
        }
        this.snackBar.open('Conta criada com sucesso!', 'Fechar', { duration: 3000 });
        this.dialogRef.close(account);
      },
      error: () => (this.loading = false),
      complete: () => (this.loading = false),
    });
  }
}
