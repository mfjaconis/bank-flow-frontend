import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

type BadgeStatus = 'ACTIVE' | 'BLOCKED' | 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED' | 'DEBIT' | 'CREDIT';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span class="badge" [ngClass]="status.toLowerCase()">{{ label }}</span>
  `,
  styles: `
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .active, .completed, .credit {
      background: #e8f5e9;
      color: #2e7d32;
    }
    .blocked, .failed, .debit {
      background: #fce8e6;
      color: #b3261e;
    }
    .pending, .reversed {
      background: #fff8e1;
      color: #f57f17;
    }
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: BadgeStatus;

  get label(): string {
    const labels: Record<BadgeStatus, string> = {
      ACTIVE: 'Ativa',
      BLOCKED: 'Bloqueada',
      PENDING: 'Pendente',
      COMPLETED: 'Concluída',
      FAILED: 'Falhou',
      REVERSED: 'Estornada',
      DEBIT: 'Débito',
      CREDIT: 'Crédito',
    };
    return labels[this.status] ?? this.status;
  }
}
