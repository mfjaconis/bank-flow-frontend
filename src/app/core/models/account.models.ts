export type AccountStatus = 'ACTIVE' | 'BLOCKED';
export type EntryType = 'DEBIT' | 'CREDIT';

export interface CreateAccountRequest {
  currency?: string;
}

export interface AccountResponse {
  id: string;
  userId: string;
  status: AccountStatus;
  currency: string;
  createdAt: string;
}

export interface BalanceResponse {
  accountId: string;
  balance: number;
  currency: string;
}

export interface LedgerEntryResponse {
  id: string;
  transferId: string | null;
  eventId: string;
  entryType: EntryType;
  amount: number;
  balanceAfter: number;
  currency: string;
  description: string | null;
  createdAt: string;
}
