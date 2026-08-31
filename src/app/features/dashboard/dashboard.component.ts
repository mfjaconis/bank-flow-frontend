import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../core/auth/auth.service';
import { AccountApiService } from '../../core/services/account-api.service';
import { AccountResponse, BalanceResponse } from '../../core/models/account.models';
import { CurrencyDisplayComponent } from '../../shared/components/currency-display/currency-display.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { CreateAccountDialogComponent } from '../accounts/create-account/create-account-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    CurrencyDisplayComponent,
    StatusBadgeComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    <h1>Dashboard</h1>

    @if (loading) {
      <mat-progress-bar mode="indeterminate" />
      <app-loading-spinner message="Carregando dados da conta..." />
    } @else if (!accountId) {
      <mat-card>
        <mat-card-content>
          <p>Nenhuma conta vinculada à sua sessão.</p>
          <p class="hint">No registro, o backend já cria uma conta padrão. Se você acabou de se registrar, faça login com o mesmo e-mail.</p>
          <button mat-flat-button color="primary" (click)="openCreateAccount()">Abrir nova conta</button>
        </mat-card-content>
      </mat-card>
    } @else if (loadError) {
      <mat-card>
        <mat-card-content>
          <p>{{ loadError }}</p>
          <button mat-flat-button color="primary" (click)="openCreateAccount()">Abrir nova conta</button>
        </mat-card-content>
      </mat-card>
    } @else {
      <div class="cards">
        <mat-card class="balance-card">
          <mat-card-header>
            <mat-card-title>Saldo disponível</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (balance) {
              <app-currency-display [value]="balance.balance" [currency]="balance.currency" />
            }
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-header>
            <mat-card-title>Minha conta</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (account) {
              <p><strong>ID:</strong> {{ account.id }}</p>
              <p><strong>Moeda:</strong> {{ account.currency }}</p>
              <p><strong>Status:</strong> <app-status-badge [status]="account.status" /></p>
              <p><strong>Criada em:</strong> {{ account.createdAt | date: 'dd/MM/yyyy HH:mm' }}</p>
            }
          </mat-card-content>
        </mat-card>
      </div>

      <div class="actions">
        <a mat-flat-button color="primary" routerLink="/transfers/new">Nova transferência</a>
        <a mat-stroked-button [routerLink]="['/accounts', accountId, 'statement']">Ver extrato</a>
        <button mat-stroked-button (click)="openCreateAccount()">Abrir nova conta</button>
      </div>
    }
  `,
  styles: `
    h1 { margin-top: 0; }
    .hint { color: rgba(0, 0, 0, 0.6); font-size: 14px; }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .balance-card mat-card-content {
      padding-top: 16px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly accountApi = inject(AccountApiService);
  private readonly dialog = inject(MatDialog);

  accountId: string | null = null;
  account: AccountResponse | null = null;
  balance: BalanceResponse | null = null;
  loading = true;
  loadError = '';

  ngOnInit(): void {
    this.authService.ensureAccountResolved().subscribe({
      next: (accountId) => {
        this.accountId = accountId;
        if (!accountId) {
          this.loading = false;
          return;
        }
        this.loadData(accountId);
      },
      error: () => (this.loading = false),
    });
  }

  openCreateAccount(): void {
    const dialogRef = this.dialog.open(CreateAccountDialogComponent, { width: '400px' });
    dialogRef.afterClosed().subscribe((account: AccountResponse | undefined) => {
      if (account) {
        this.authService.setAccountId(account.id);
        this.accountId = account.id;
        this.loadData(account.id);
      }
    });
  }

  private loadData(accountId: string): void {
    this.loading = true;
    this.loadError = '';
    this.accountApi.getById(accountId).subscribe({
      next: (account) => (this.account = account),
      error: () => {
        this.loadError = 'Conta não encontrada ou sem permissão de acesso.';
        this.loading = false;
      },
    });
    this.accountApi.getBalance(accountId).subscribe({
      next: (balance) => {
        this.balance = balance;
        this.loading = false;
      },
      error: () => {
        this.loadError = 'Não foi possível carregar o saldo da conta.';
        this.loading = false;
      },
    });
  }
}
