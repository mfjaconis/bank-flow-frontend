import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';
import { ErrorMessageComponent } from '../../../shared/components/error-message/error-message.component';
import { passwordMatchValidator } from '../../../shared/validators/password.validators';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ErrorMessageComponent,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Criar conta</mat-card-title>
        <mat-card-subtitle>Registre-se no BankFlow</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          @if (errorMessage) {
            <app-error-message [message]="errorMessage" />
          }
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>E-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.hasError('email')) {
              <mat-error>E-mail inválido</mat-error>
            }
            @if (form.controls.email.hasError('required')) {
              <mat-error>E-mail é obrigatório</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Senha</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
            @if (form.controls.password.hasError('minlength')) {
              <mat-error>Mínimo de 6 caracteres</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Confirmar senha</mat-label>
            <input matInput type="password" formControlName="confirmPassword" autocomplete="new-password" />
            @if (form.controls.confirmPassword.hasError('passwordMismatch')) {
              <mat-error>As senhas não coincidem</mat-error>
            }
          </mat-form-field>
          <button mat-flat-button color="primary" type="submit" class="full-width" [disabled]="form.invalid || loading">
            {{ loading ? 'Registrando...' : 'Criar conta' }}
          </button>
        </form>
      </mat-card-content>
      <mat-card-actions align="end">
        <a mat-button routerLink="/login">Já tenho conta</a>
      </mat-card-actions>
    </mat-card>
  `,
  styles: `
    .full-width { width: 100%; margin-bottom: 8px; }
    mat-card-content { padding-top: 16px; }
    app-error-message { display: block; margin-bottom: 16px; }
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  loading = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator('password', 'confirmPassword') }
  );

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const { email, password } = this.form.getRawValue();
    this.authService.register({ email, password }).subscribe({
      next: () => {
        this.snackBar.open('Conta criada! Faça login para continuar.', 'Fechar', { duration: 5000 });
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message ?? 'Erro ao criar conta.';
      },
      complete: () => (this.loading = false),
    });
  }
}
