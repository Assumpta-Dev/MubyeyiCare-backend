// src/types/common.types.ts

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export type Language = 'KINYARWANDA' | 'ENGLISH' | 'FRENCH';

export type AlertLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface LocalizedContent {
  kin: string;
  en: string;
  fr: string;
}
