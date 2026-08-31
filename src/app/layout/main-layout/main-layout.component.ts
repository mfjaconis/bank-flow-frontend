import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth/auth.service';
import { AccountApiService } from '../../core/services/account-api.service';
import { CurrencyBrlPipe } from '../../shared/pipes/currency-brl.pipe';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    CurrencyBrlPipe,
  ],
  template: `
    <mat-sidenav-container class="layout-container">
      <mat-sidenav
        #sidenav
        [mode]="isHandset() ? 'over' : 'side'"
        [opened]="!isHandset()"
      >
        <div class="sidenav-header">
          <h2>BankFlow</h2>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          @if (accountId()) {
            <a mat-list-item [routerLink]="['/accounts', accountId()]" routerLinkActive="active">
              <mat-icon matListItemIcon>account_balance</mat-icon>
              <span matListItemTitle>Minha Conta</span>
            </a>
            <a mat-list-item [routerLink]="['/accounts', accountId(), 'statement']" routerLinkActive="active">
              <mat-icon matListItemIcon>receipt_long</mat-icon>
              <span matListItemTitle>Extrato</span>
            </a>
          }
          <a mat-list-item routerLink="/transfers/new" routerLinkActive="active">
            <mat-icon matListItemIcon>swap_horiz</mat-icon>
            <span matListItemTitle>Transferir</span>
          </a>
          <a mat-list-item routerLink="/profile" routerLinkActive="active">
            <mat-icon matListItemIcon>person</mat-icon>
            <span matListItemTitle>Perfil</span>
          </a>
          <a mat-list-item (click)="logout()" class="logout-item">
            <mat-icon matListItemIcon>logout</mat-icon>
            <span matListItemTitle>Sair</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary">
          @if (isHandset()) {
            <button mat-icon-button (click)="sidenav.toggle()">
              <mat-icon>menu</mat-icon>
            </button>
          }
          <span>BankFlow</span>
          <span class="spacer"></span>
          @if (balance() !== null) {
            <span class="balance-chip">{{ balance() | currencyBrl }}</span>
          }
          <button mat-icon-button (click)="logout()" aria-label="Sair">
            <mat-icon>logout</mat-icon>
          </button>
        </mat-toolbar>
        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .layout-container {
      height: 100vh;
    }
    .sidenav-header {
      padding: 16px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.12);
    }
    .sidenav-header h2 {
      margin: 0;
      color: #1565c0;
    }
    .spacer {
      flex: 1;
    }
    .balance-chip {
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 14px;
      margin-right: 8px;
    }
    .content {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    a.active {
      background: rgba(21, 101, 192, 0.08);
    }
    .logout-item {
      cursor: pointer;
      margin-top: 8px;
      border-top: 1px solid rgba(0, 0, 0, 0.12);
    }
  `,
})
export class MainLayoutComponent implements OnInit {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authService = inject(AuthService);
  private readonly accountApi = inject(AccountApiService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly isHandset = signal(false);
  readonly accountId = this.authService.accountId;
  readonly balance = signal<number | null>(null);
  loggingOut = false;

  ngOnInit(): void {
    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe((result) => {
      this.isHandset.set(result.matches);
    });

    this.authService.ensureAccountResolved().subscribe({
      next: (id) => {
        if (id) {
          this.accountApi.getBalance(id).subscribe({
            next: (res) => this.balance.set(res.balance),
            error: () => this.balance.set(null),
          });
        }
      },
    });
  }

  logout(): void {
    if (this.loggingOut) {
      return;
    }
    this.loggingOut = true;
    this.authService.logout().subscribe({
      next: () => {
        this.snackBar.open('Logout realizado com sucesso.', 'Fechar', { duration: 3000 });
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      },
      complete: () => (this.loggingOut = false),
    });
  }
}
