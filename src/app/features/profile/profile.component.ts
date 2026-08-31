import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth/auth.service';
import { MeResponse } from '../../core/models/auth.models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [DatePipe, MatCardModule, MatButtonModule, LoadingSpinnerComponent],
  template: `
    <h1>Meu perfil</h1>

    @if (loading) {
      <app-loading-spinner message="Carregando perfil..." />
    } @else if (user) {
      <mat-card>
        <mat-card-content>
          <p><strong>E-mail:</strong> {{ user.email }}</p>
          <p><strong>Perfil:</strong> {{ user.role }}</p>
          <p><strong>Membro desde:</strong> {{ user.createdAt | date: 'dd/MM/yyyy' }}</p>
        </mat-card-content>
        <mat-card-actions>
          <button mat-flat-button color="warn" (click)="logout()" [disabled]="loggingOut">
            {{ loggingOut ? 'Saindo...' : 'Sair' }}
          </button>
        </mat-card-actions>
      </mat-card>
    }
  `,
  styles: `h1 { margin-top: 0; }`,
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  user: MeResponse | null = null;
  loading = true;
  loggingOut = false;

  ngOnInit(): void {
    this.authService.getMe().subscribe({
      next: (user) => {
        this.user = user;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  logout(): void {
    this.loggingOut = true;
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      },
    });
  }
}
