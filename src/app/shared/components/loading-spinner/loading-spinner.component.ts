import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  template: `
  <div class="loading-container">
    <mat-spinner [diameter]="diameter"></mat-spinner>
    @if (message) {
      <p>{{ message }}</p>
    }
  </div>
  `,
  styles: `
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 32px;
    }
    p {
      margin: 0;
      color: rgba(0, 0, 0, 0.6);
    }
  `,
})
export class LoadingSpinnerComponent {
  @Input() diameter = 48;
  @Input() message = '';
}
