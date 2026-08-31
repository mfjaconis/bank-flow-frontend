import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AccountApiService } from '../../../core/services/account-api.service';
import { AccountResponse } from '../../../core/models/account.models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-account-details',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    StatusBadgeComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    @if (loading) {
      <app-loading-spinner message="Carregando conta..." />
    } @else if (account) {
      <h1>Detalhes da conta</h1>
      <mat-card>
        <mat-card-content>
          <p><strong>ID:</strong> {{ account.id }}</p>
          <p><strong>Usuário:</strong> {{ account.userId }}</p>
          <p><strong>Moeda:</strong> {{ account.currency }}</p>
          <p><strong>Status:</strong> <app-status-badge [status]="account.status" /></p>
          <p><strong>Criada em:</strong> {{ account.createdAt | date: 'dd/MM/yyyy HH:mm' }}</p>
        </mat-card-content>
        <mat-card-actions>
          <a mat-button [routerLink]="['/accounts', account.id, 'statement']">Ver extrato</a>
          <a mat-button routerLink="/dashboard">Voltar</a>
        </mat-card-actions>
      </mat-card>
    }
  `,
})
export class AccountDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly accountApi = inject(AccountApiService);

  account: AccountResponse | null = null;
  loading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.accountApi.getById(id).subscribe({
      next: (account) => {
        this.account = account;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
