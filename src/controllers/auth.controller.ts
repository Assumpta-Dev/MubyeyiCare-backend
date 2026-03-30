// src/controllers/auth.controller.ts
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from '../types/auth.types';
import { ApiResponse } from '../types/common.types';

export class AuthController {
  private authService = new AuthService();

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: RegisterDto = req.body;
      const result = await this.authService.register(dto);
      const response: ApiResponse = { success: true, message: 'Registration successful. Verify your phone.', data: result };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: LoginDto = req.body;
      const result = await this.authService.login(dto);
      const response: ApiResponse = { success: true, message: 'Login successful', data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { phone, otp } = req.body;
      const result = await this.authService.verifyOtp(phone, otp);
      const response: ApiResponse = { success: true, message: 'Phone verified successfully', data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: RefreshTokenDto = req.body;
      const tokens = await this.authService.refreshToken(dto.refreshToken);
      const response: ApiResponse = { success: true, message: 'Token refreshed', data: tokens };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      await this.authService.logout(refreshToken);
      const response: ApiResponse = { success: true, message: 'Logged out successfully' };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
