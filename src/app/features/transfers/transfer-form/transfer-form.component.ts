import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../core/auth/auth.service';
import { TransferApiService } from '../../../core/services/transfer-api.service';

function differentAccountsValidator(control: AbstractControl): ValidationErrors | null {
  const source = control.get('sourceAccountId')?.value;
  const destination = control.get('destinationAccountId')?.value;
  if (source && destination && source === destination) {
    return { sameAccount: true };
  }
  return null;
}

@Component({
  selector: 'app-transfer-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h1>Nova transferência</h1>
    <mat-card>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Conta de origem</mat-label>
            <input matInput formControlName="sourceAccountId" readonly />
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Conta de destino (UUID)</mat-label>
            <input matInput formControlName="destinationAccountId" placeholder="UUID da conta destino" />
            @if (form.hasError('sameAccount')) {
              <mat-error>Conta de origem e destino devem ser diferentes</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Valor</mat-label>
            <input matInput type="number" formControlName="amount" min="0.01" step="0.01" />
            @if (form.controls.amount.hasError('min')) {
              <mat-error>Valor mínimo: R$ 0,01</mat-error>
            }
          </mat-form-field>
          <button mat-flat-button color="primary" type="submit" class="full-width" [disabled]="form.invalid || loading">
            {{ loading ? 'Transferindo...' : 'Transferir' }}
          </button>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    h1 { margin-top: 0; }
    .full-width { width: 100%; margin-bottom: 8px; }
  `,
})
export class TransferFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly transferApi = inject(TransferApiService);
  private readonly router = inject(Router);

  loading = false;
  form = this.fb.nonNullable.group(
    {
      sourceAccountId: ['', Validators.required],
      destinationAccountId: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0.01)]],
    },
    { validators: differentAccountsValidator }
  );

  ngOnInit(): void {
    this.authService.ensureAccountResolved().subscribe({
      next: (accountId) => {
        if (accountId) {
          this.form.patchValue({ sourceAccountId: accountId });
        }
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const idempotencyKey = crypto.randomUUID();

    this.transferApi.create(this.form.getRawValue(), idempotencyKey).subscribe({
      next: (transfer) => {
        this.router.navigate(['/transfers', transfer.id]);
      },
      error: () => (this.loading = false),
      complete: () => (this.loading = false),
    });
  }
}
