import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'currencyBrl', standalone: true })
export class CurrencyBrlPipe implements PipeTransform {
  transform(value: number | null | undefined, currency = 'BRL'): string {
    if (value === null || value === undefined) {
      return '—';
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(value);
  }
}
