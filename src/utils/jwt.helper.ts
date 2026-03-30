// src/utils/jwt.helper.ts
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { JwtPayload, AuthTokens } from "../types/auth.types";
import { AppError } from "./errors";

export class JwtHelper {
  static generateTokens(payload: Omit<JwtPayload, "iat" | "exp">): AuthTokens {
    const accessOptions = {
      expiresIn: env.JWT_ACCESS_EXPIRES,
    } as SignOptions;
    const refreshOptions = {
      expiresIn: env.JWT_REFRESH_EXPIRES,
    } as SignOptions;

    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, accessOptions);
    const refreshToken = jwt.sign(
      payload,
      env.JWT_REFRESH_SECRET,
      refreshOptions,
    );
    return { accessToken, refreshToken };
  }

  static verifyAccessToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }
  }

  static verifyRefreshToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
    } catch {
      throw new AppError("Invalid or expired refresh token", 401);
    }
  }
}
