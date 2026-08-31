import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="auth-layout">
      <div class="auth-card">
        <div class="brand">
          <h1>BankFlow</h1>
          <p>Sua conta digital</p>
        </div>
        <router-outlet />
      </div>
    </div>
  `,
  styles: `
    .auth-layout {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #e3f2fd 0%, #f5f5f5 100%);
      padding: 24px;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
    }
    .brand {
      text-align: center;
      margin-bottom: 24px;
    }
    .brand h1 {
      margin: 0;
      font-size: 2rem;
      color: #1565c0;
    }
    .brand p {
      margin: 4px 0 0;
      color: rgba(0, 0, 0, 0.6);
    }
  `,
})
export class AuthLayoutComponent {}
