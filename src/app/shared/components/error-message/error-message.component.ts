import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-error-message',
  standalone: true,
  template: `
    <div class="error-message" role="alert">
      {{ message }}
    </div>
  `,
  styles: `
    .error-message {
      color: #b3261e;
      background: #fce8e6;
      border-radius: 4px;
      padding: 12px 16px;
      font-size: 14px;
    }
  `,
})
export class ErrorMessageComponent {
  @Input({ required: true }) message!: string;
}
