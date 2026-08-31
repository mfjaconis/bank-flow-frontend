import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  LoginRequest,
  LogoutResponse,
  MeResponse,
  RefreshRequest,
  RegisterRequest,
} from '../models/auth.models';
import { AccountContextService } from './account-context.service';
import { AuthStorageService } from './auth-storage.service';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(AuthStorageService);
  private readonly tokenService = inject(TokenService);
  private readonly accountContext = inject(AccountContextService);

  private readonly accessTokenSignal = signal<string | null>(this.storage.getAccessToken());
  private readonly accountIdSignal = signal<string | null>(this.storage.getAccountId());
  private readonly refreshInProgress = signal(false);

  readonly isAuthenticated = computed(() =>
    this.tokenService.isAuthenticated(this.accessTokenSignal())
  );

  readonly accountId = this.accountIdSignal.asReadonly();

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, request).pipe(
      tap((response) => {
        if (response.accountId) {
          this.storage.setPendingAccount(request.email, response.accountId);
          this.accountIdSignal.set(response.accountId);
        }
      })
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, request).pipe(
      tap((response) => {
        this.persistTokens(response);
        this.storage.setUserEmail(request.email);
      }),
      switchMap((response) =>
        this.resolveAccountAfterAuth(request.email).pipe(switchMap(() => of(response)))
      )
    );
  }

  refresh(): Observable<AuthResponse> {
    const refreshToken = this.storage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    const body: RefreshRequest = { refreshToken };
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/refresh`, body).pipe(
      tap((response) => this.persistTokens(response))
    );
  }

  logout(): Observable<LogoutResponse> {
    return this.http.post<LogoutResponse>(`${environment.apiUrl}/auth/logout`, {}).pipe(
      tap(() => this.clearSession())
    );
  }

  getMe(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${environment.apiUrl}/auth/me`).pipe(
      tap((me) => {
        this.storage.setUserId(me.id);
        this.storage.setUserEmail(me.email);
      })
    );
  }

  ensureAccountResolved(): Observable<string | null> {
    const token = this.getAccessToken();
    if (!token) {
      return of(null);
    }

    const userId = this.tokenService.getUserId(token);
    const currentAccountId = this.accountIdSignal();

    if (userId && currentAccountId) {
      return this.accountContext.validateAccount(currentAccountId, userId).pipe(
        tap((accountId) => this.updateAccountId(accountId, this.storage.getUserEmail() ?? undefined))
      );
    }

    return this.getMe().pipe(
      switchMap((me) => this.accountContext.resolvePrimaryAccount(me.id, me.email)),
      tap((accountId) => this.updateAccountId(accountId, this.storage.getUserEmail() ?? undefined))
    );
  }

  setAccountId(accountId: string, email?: string): void {
    const userEmail = email ?? this.storage.getUserEmail();
    const userId = this.storage.getUserId();

    if (userId) {
      this.storage.setAccountIdForUser(userId, accountId);
    }
    if (userEmail) {
      this.storage.saveAccountIdForEmail(userEmail, accountId);
    } else {
      this.storage.setAccountId(accountId);
    }
    this.accountIdSignal.set(accountId);
  }

  getAccessToken(): string | null {
    return this.accessTokenSignal();
  }

  isRefreshInProgress(): boolean {
    return this.refreshInProgress();
  }

  setRefreshInProgress(value: boolean): void {
    this.refreshInProgress.set(value);
  }

  clearSession(): void {
    this.storage.clearSession();
    this.accessTokenSignal.set(null);
    this.accountIdSignal.set(null);
  }

  private resolveAccountAfterAuth(email: string): Observable<string | null> {
    const token = this.getAccessToken();
    const userId = token ? this.tokenService.getUserId(token) : null;

    if (!userId) {
      return this.getMe().pipe(
        switchMap((me) =>
          this.accountContext.resolvePrimaryAccount(me.id, me.email).pipe(
            tap((accountId) => this.updateAccountId(accountId, me.email))
          )
        )
      );
    }

    return this.accountContext.resolvePrimaryAccount(userId, email).pipe(
      tap((accountId) => this.updateAccountId(accountId, email))
    );
  }

  private updateAccountId(accountId: string | null, email?: string): void {
    if (accountId) {
      this.setAccountId(accountId, email);
    } else {
      this.storage.clearAccountId();
      this.accountIdSignal.set(null);
    }
  }

  private persistTokens(response: AuthResponse): void {
    if (response.token) {
      this.storage.setAccessToken(response.token);
      this.accessTokenSignal.set(response.token);
      const userId = this.tokenService.getUserId(response.token);
      if (userId) {
        this.storage.setUserId(userId);
      }
    }
    if (response.refreshToken) {
      this.storage.setRefreshToken(response.refreshToken);
    }
  }
}
