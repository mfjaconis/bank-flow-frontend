import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AccountApiService } from '../../../core/services/account-api.service';
import { LedgerEntryResponse } from '../../../core/models/account.models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { CurrencyBrlPipe } from '../../../shared/pipes/currency-brl.pipe';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-statement',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    StatusBadgeComponent,
    CurrencyBrlPipe,
    LoadingSpinnerComponent,
  ],
  template: `
    <h1>Extrato</h1>

    @if (loading) {
      <app-loading-spinner message="Carregando extrato..." />
    } @else {
      <mat-card>
        @if (entries.length === 0) {
          <mat-card-content>
            <p>Nenhuma movimentação encontrada.</p>
          </mat-card-content>
        } @else {
          <table mat-table [dataSource]="entries" class="full-width">
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef>Data</th>
              <td mat-cell *matCellDef="let row">{{ row.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            </ng-container>
            <ng-container matColumnDef="entryType">
              <th mat-header-cell *matHeaderCellDef>Tipo</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [status]="row.entryType" />
              </td>
            </ng-container>
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Valor</th>
              <td mat-cell *matCellDef="let row">{{ row.amount | currencyBrl: row.currency }}</td>
            </ng-container>
            <ng-container matColumnDef="balanceAfter">
              <th mat-header-cell *matHeaderCellDef>Saldo após</th>
              <td mat-cell *matCellDef="let row">{{ row.balanceAfter | currencyBrl: row.currency }}</td>
            </ng-container>
            <ng-container matColumnDef="description">
              <th mat-header-cell *matHeaderCellDef>Descrição</th>
              <td mat-cell *matCellDef="let row">{{ row.description ?? '—' }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
        }
        <mat-card-actions>
          <a mat-button routerLink="/dashboard">Voltar</a>
        </mat-card-actions>
      </mat-card>
    }
  `,
  styles: `
    .full-width { width: 100%; }
    h1 { margin-top: 0; }
  `,
})
export class StatementComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly accountApi = inject(AccountApiService);

  entries: LedgerEntryResponse[] = [];
  loading = true;
  displayedColumns = ['createdAt', 'entryType', 'amount', 'balanceAfter', 'description'];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.accountApi.getStatement(id).subscribe({
      next: (entries) => {
        this.entries = entries;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
