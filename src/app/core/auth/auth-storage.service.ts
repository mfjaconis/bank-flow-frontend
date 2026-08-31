import { Injectable } from '@angular/core';

const ACCESS_TOKEN_KEY = 'bankflow_access_token';
const REFRESH_TOKEN_KEY = 'bankflow_refresh_token';
const ACCOUNT_ID_KEY = 'bankflow_account_id';
const USER_ID_KEY = 'bankflow_user_id';
const USER_EMAIL_KEY = 'bankflow_user_email';
const ACCOUNT_BY_EMAIL_KEY = 'bankflow_account_by_email';
const ACCOUNT_BY_USER_KEY = 'bankflow_account_by_user';
const PENDING_ACCOUNT_KEY = 'bankflow_pending_account';

interface PendingAccount {
  email: string;
  accountId: string;
}

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  setAccessToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }

  getAccountId(): string | null {
    return localStorage.getItem(ACCOUNT_ID_KEY);
  }

  setAccountId(accountId: string): void {
    localStorage.setItem(ACCOUNT_ID_KEY, accountId);
  }

  clearAccountId(): void {
    localStorage.removeItem(ACCOUNT_ID_KEY);
  }

  getUserId(): string | null {
    return localStorage.getItem(USER_ID_KEY);
  }

  setUserId(userId: string): void {
    localStorage.setItem(USER_ID_KEY, userId);
  }

  getUserEmail(): string | null {
    return localStorage.getItem(USER_EMAIL_KEY);
  }

  setUserEmail(email: string): void {
    localStorage.setItem(USER_EMAIL_KEY, email);
  }

  getAccountIdForEmail(email: string): string | null {
    const map = this.getAccountByEmailMap();
    return map[email.toLowerCase()] ?? null;
  }

  saveAccountIdForEmail(email: string, accountId: string): void {
    const map = this.getAccountByEmailMap();
    map[email.toLowerCase()] = accountId;
    localStorage.setItem(ACCOUNT_BY_EMAIL_KEY, JSON.stringify(map));
    this.setAccountId(accountId);
  }

  getAccountIdForUser(userId: string): string | null {
    const map = this.getAccountByUserMap();
    return map[userId] ?? null;
  }

  setAccountIdForUser(userId: string, accountId: string): void {
    const map = this.getAccountByUserMap();
    map[userId] = accountId;
    localStorage.setItem(ACCOUNT_BY_USER_KEY, JSON.stringify(map));
    this.setAccountId(accountId);
  }

  setPendingAccount(email: string, accountId: string): void {
    const pending: PendingAccount = { email: email.toLowerCase(), accountId };
    localStorage.setItem(PENDING_ACCOUNT_KEY, JSON.stringify(pending));
    this.saveAccountIdForEmail(email, accountId);
  }

  getPendingAccount(email: string): string | null {
    const raw = localStorage.getItem(PENDING_ACCOUNT_KEY);
    if (!raw) {
      return null;
    }
    try {
      const pending = JSON.parse(raw) as PendingAccount;
      if (pending.email === email.toLowerCase()) {
        return pending.accountId;
      }
    } catch {
      return null;
    }
    return null;
  }

  clearPendingAccount(): void {
    localStorage.removeItem(PENDING_ACCOUNT_KEY);
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(ACCOUNT_ID_KEY);
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(USER_EMAIL_KEY);
  }

  private getAccountByEmailMap(): Record<string, string> {
    return this.parseMap(ACCOUNT_BY_EMAIL_KEY);
  }

  private getAccountByUserMap(): Record<string, string> {
    return this.parseMap(ACCOUNT_BY_USER_KEY);
  }

  private parseMap(key: string): Record<string, string> {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  }
}
