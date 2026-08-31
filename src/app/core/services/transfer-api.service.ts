import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateTransferRequest, TransferResponse } from '../models/transfer.models';

@Injectable({ providedIn: 'root' })
export class TransferApiService {
  private readonly http = inject(HttpClient);

  create(request: CreateTransferRequest, idempotencyKey?: string): Observable<TransferResponse> {
    const key = idempotencyKey ?? crypto.randomUUID();
    const headers = new HttpHeaders({ 'Idempotency-Key': key });
    return this.http.post<TransferResponse>(`${environment.apiUrl}/transfers`, request, { headers });
  }

  getById(id: string): Observable<TransferResponse> {
    return this.http.get<TransferResponse>(`${environment.apiUrl}/transfers/${id}`);
  }
}
