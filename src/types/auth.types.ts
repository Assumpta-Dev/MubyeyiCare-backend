// src/types/auth.types.ts
import { Request } from 'express';

export type UserRole = 'MOTHER' | 'HEALTH_WORKER' | 'ADMIN' | 'NGO_PARTNER';

export interface JwtPayload {
  userId: string;
  role: UserRole;
  phone: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export interface RegisterDto {
  phone: string;
  password: string;
  email?: string;
  preferredLang?: 'KINYARWANDA' | 'ENGLISH' | 'FRENCH';
  role?: UserRole;
}

export interface LoginDto {
  phone: string;
  password: string;
}

export interface VerifyOtpDto {
  phone: string;
  otp: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: {
    id: string;
    phone: string;
    email?: string;
    role: UserRole;
    preferredLang: string;
    isVerified: boolean;
  };
  tokens: AuthTokens;
}
