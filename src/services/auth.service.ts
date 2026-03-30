// src/services/auth.service.ts
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import { JwtHelper } from "../utils/jwt.helper";
import { AppError } from "../utils/errors";
import {
  RegisterDto,
  LoginDto,
  AuthResponse,
  AuthTokens,
  UserRole,
} from "../types/auth.types";

export class AuthService {
  async register(dto: RegisterDto): Promise<{ userId: string }> {
    const existing = await prisma.user.findUnique({
      where: { phone: dto.phone },
    });
    if (existing) throw new AppError("Phone number already registered", 409);

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await prisma.user.create({
      data: {
        phone: dto.phone,
        email: dto.email,
        passwordHash,
        role: dto.role ?? "MOTHER",
        preferredLang: dto.preferredLang ?? "KINYARWANDA",
      },
    });

    // TODO: Send OTP via SMS (integrate with Rwandan SMS gateway)
    return { userId: user.id };
  }

  async verifyOtp(phone: string, otp: string): Promise<AuthResponse> {
    // Mock OTP check — replace with real SMS OTP service
    if (otp !== "1234") throw new AppError("Invalid OTP", 400);

    const user = await prisma.user.update({
      where: { phone },
      data: { isVerified: true },
    });

    const tokens = JwtHelper.generateTokens({
      userId: user.id,
      role: user.role as UserRole,
      phone: user.phone,
    });
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email ?? undefined,
        role: user.role as UserRole,
        preferredLang: user.preferredLang,
        isVerified: user.isVerified,
      },
      tokens,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user) throw new AppError("Invalid credentials", 401);
    if (!user.isVerified) throw new AppError("Phone not verified", 403);
    if (!user.isActive) throw new AppError("Account deactivated", 403);

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) throw new AppError("Invalid credentials", 401);

    const tokens = JwtHelper.generateTokens({
      userId: user.id,
      role: user.role as UserRole,
      phone: user.phone,
    });
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email ?? undefined,
        role: user.role as UserRole,
        preferredLang: user.preferredLang,
        isVerified: user.isVerified,
      },
      tokens,
    };
  }

  async refreshToken(token: string): Promise<AuthTokens> {
    const record = await prisma.refreshToken.findUnique({ where: { token } });
    if (!record || record.expiresAt < new Date())
      throw new AppError("Invalid or expired refresh token", 401);

    const payload = JwtHelper.verifyRefreshToken(token);
    const tokens = JwtHelper.generateTokens({
      userId: payload.userId,
      role: payload.role,
      phone: payload.phone,
    });

    // Rotate refresh token
    await prisma.refreshToken.delete({ where: { token } });
    await this.saveRefreshToken(record.userId, tokens.refreshToken);

    return tokens;
  }

  async logout(token: string): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }

  private async saveRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await prisma.refreshToken.create({ data: { userId, token, expiresAt } });
  }
}
