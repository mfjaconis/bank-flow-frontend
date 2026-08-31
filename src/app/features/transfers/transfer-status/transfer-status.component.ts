import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { interval, Subscription, switchMap, takeWhile, tap } from 'rxjs';
import { TransferApiService } from '../../../core/services/transfer-api.service';
import { TransferResponse, TransferStatus } from '../../../core/models/transfer.models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { CurrencyBrlPipe } from '../../../shared/pipes/currency-brl.pipe';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

const TERMINAL_STATUSES: TransferStatus[] = ['COMPLETED', 'FAILED', 'REVERSED'];

@Component({
  selector: 'app-transfer-status',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    StatusBadgeComponent,
    CurrencyBrlPipe,
    LoadingSpinnerComponent,
  ],
  template: `
    <h1>Status da transferência</h1>

    @if (!transfer) {
      <app-loading-spinner message="Carregando transferência..." />
      @if (polling) {
        <mat-progress-bar mode="indeterminate" />
        <p class="polling-msg">Aguardando processamento...</p>
      }
    } @else {
      <mat-card>
        <mat-card-content>
          <p><strong>ID:</strong> {{ transfer.id }}</p>
          <p><strong>Status:</strong> <app-status-badge [status]="transfer.status" /></p>
          <p><strong>Valor:</strong> {{ transfer.amount | currencyBrl: transfer.currency }}</p>
          <p><strong>Origem:</strong> {{ transfer.sourceAccountId }}</p>
          <p><strong>Destino:</strong> {{ transfer.destinationAccountId }}</p>
          <p><strong>Criada em:</strong> {{ transfer.createdAt | date: 'dd/MM/yyyy HH:mm:ss' }}</p>
          <p><strong>Atualizada em:</strong> {{ transfer.updatedAt | date: 'dd/MM/yyyy HH:mm:ss' }}</p>
        </mat-card-content>
        @if (polling) {
          <mat-progress-bar mode="indeterminate" />
        }
        <mat-card-actions>
          <a mat-button routerLink="/dashboard">Voltar ao dashboard</a>
          <a mat-button routerLink="/transfers/new">Nova transferência</a>
        </mat-card-actions>
      </mat-card>
    }
  `,
  styles: `
    h1 { margin-top: 0; }
    .polling-msg { text-align: center; color: rgba(0,0,0,0.6); }
  `,
})
export class TransferStatusComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly transferApi = inject(TransferApiService);
  private readonly snackBar = inject(MatSnackBar);

  transfer: TransferResponse | null = null;
  polling = false;
  private pollSub?: Subscription;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loadAndPoll(id);
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  private loadAndPoll(id: string): void {
    this.transferApi.getById(id).subscribe({
      next: (transfer) => {
        this.transfer = transfer;
        if (!TERMINAL_STATUSES.includes(transfer.status)) {
          this.startPolling(id);
        } else {
          this.showResultSnackbar(transfer.status);
        }
      },
    });
  }

  private startPolling(id: string): void {
    this.polling = true;
    this.pollSub = interval(2000)
      .pipe(
        switchMap(() => this.transferApi.getById(id)),
        tap((transfer) => (this.transfer = transfer)),
        takeWhile((transfer) => !TERMINAL_STATUSES.includes(transfer.status), true)
      )
      .subscribe({
        complete: () => {
          this.polling = false;
          if (this.transfer) {
            this.showResultSnackbar(this.transfer.status);
          }
        },
      });
  }

  private showResultSnackbar(status: TransferStatus): void {
    const messages: Record<TransferStatus, string> = {
      COMPLETED: 'Transferência concluída com sucesso!',
      FAILED: 'Transferência falhou.',
      REVERSED: 'Transferência estornada.',
      PENDING: 'Transferência pendente.',
    };
    this.snackBar.open(messages[status], 'Fechar', { duration: 5000 });
  }
}
