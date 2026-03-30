// src/utils/response.helper.ts
import { Response } from 'express';
import { ApiResponse, PaginationMeta } from '../types/common.types';

export class ResponseHelper {
  static success<T>(res: Response, data: T, message = 'Success', statusCode = 200): void {
    res.status(statusCode).json(<ApiResponse<T>>{
      success: true,
      message,
      data,
    });
  }

  static paginated<T>(
    res: Response,
    data: T[],
    meta: PaginationMeta,
    message = 'Retrieved successfully'
  ): void {
    res.status(200).json(<ApiResponse<T[]>>{
      success: true,
      message,
      data,
      meta,
    });
  }

  static error(res: Response, message: string, statusCode = 500): void {
    res.status(statusCode).json(<ApiResponse>{
      success: false,
      message,
      error: message,
    });
  }
}
