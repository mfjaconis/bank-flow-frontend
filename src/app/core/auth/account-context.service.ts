import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { AccountApiService } from '../services/account-api.service';
import { AuthStorageService } from './auth-storage.service';

@Injectable({ providedIn: 'root' })
export class AccountContextService {
  private readonly storage = inject(AuthStorageService);
  private readonly accountApi = inject(AccountApiService);

  resolvePrimaryAccount(userId: string, email: string): Observable<string | null> {
    const candidates = [
      this.storage.getAccountIdForUser(userId),
      this.storage.getAccountIdForEmail(email),
      this.storage.getPendingAccount(email),
      this.storage.getAccountId(),
    ].filter((id): id is string => !!id);

    const uniqueCandidates = [...new Set(candidates)];

    if (uniqueCandidates.length === 0) {
      return of(null);
    }

    return this.validateFirstOwnedAccount(uniqueCandidates, userId).pipe(
      tap((accountId) => {
        if (accountId) {
          this.storage.setAccountIdForUser(userId, accountId);
          this.storage.saveAccountIdForEmail(email, accountId);
          this.storage.clearPendingAccount();
        } else {
          this.storage.clearAccountId();
        }
      })
    );
  }

  validateAccount(accountId: string, userId: string): Observable<string | null> {
    return this.accountApi.getById(accountId, { silent: true }).pipe(
      map((account) => (account.userId === userId ? account.id : null)),
      catchError(() => of(null))
    );
  }

  private validateFirstOwnedAccount(
    candidates: string[],
    userId: string
  ): Observable<string | null> {
    if (candidates.length === 0) {
      return of(null);
    }

    const [first, ...rest] = candidates;
    return this.validateAccount(first, userId).pipe(
      switchMap((validId) => (validId ? of(validId) : this.validateFirstOwnedAccount(rest, userId)))
    );
  }
}
