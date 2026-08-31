import { Component, Input } from '@angular/core';
import { CurrencyBrlPipe } from '../../pipes/currency-brl.pipe';

@Component({
  selector: 'app-currency-display',
  standalone: true,
  imports: [CurrencyBrlPipe],
  template: `
    <span class="currency" [class.negative]="value < 0">
      {{ value | currencyBrl: currency }}
    </span>
  `,
  styles: `
    .currency {
      font-weight: 600;
      font-size: 1.5rem;
    }
    .negative {
      color: #b3261e;
    }
  `,
})
export class CurrencyDisplayComponent {
  @Input({ required: true }) value!: number;
  @Input() currency = 'BRL';
}
