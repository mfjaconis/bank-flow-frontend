import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AccountResponse,
  BalanceResponse,
  CreateAccountRequest,
  LedgerEntryResponse,
} from '../models/account.models';

@Injectable({ providedIn: 'root' })
export class AccountApiService {
  private readonly http = inject(HttpClient);

  create(request?: CreateAccountRequest): Observable<AccountResponse> {
    return this.http.post<AccountResponse>(`${environment.apiUrl}/accounts`, request ?? {});
  }

  getById(id: string, options?: { silent?: boolean }): Observable<AccountResponse> {
    const headers = options?.silent
      ? new HttpHeaders({ 'X-Skip-Error-Snackbar': 'true' })
      : undefined;
    return this.http.get<AccountResponse>(`${environment.apiUrl}/accounts/${id}`, { headers });
  }

  getBalance(id: string): Observable<BalanceResponse> {
    return this.http.get<BalanceResponse>(`${environment.apiUrl}/accounts/${id}/balance`);
  }

  getStatement(id: string): Observable<LedgerEntryResponse[]> {
    return this.http.get<LedgerEntryResponse[]>(`${environment.apiUrl}/accounts/${id}/statement`);
  }
}
