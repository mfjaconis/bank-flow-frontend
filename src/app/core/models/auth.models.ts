export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface AuthResponse {
  message: string;
  email: string;
  token?: string;
  refreshToken?: string;
  accountId?: string;
}

export interface MeResponse {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface LogoutResponse {
  message: string;
  revokedTokens: number;
}
