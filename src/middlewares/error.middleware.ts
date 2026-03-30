// src/middlewares/error.middleware.ts
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { ApiResponse } from "../types/common.types";
import { logger } from "../config/logger";

interface PrismaError extends Error {
  code: string;
}

const isConnectionClosedError = (err: Error): boolean => {
  const message = err.message.toLowerCase();
  return (
    message.includes("failed to connect to upstream database") ||
    message.includes("server has closed the connection") ||
    message.includes("connection") && message.includes("closed") ||
    message.includes("econnreset") ||
    message.includes("econnrefused")
  );
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      message: err.message,
      error: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Prisma unique constraint violation
  if ((err as PrismaError).code === "P2002") {
    res
      .status(409)
      .json(<ApiResponse>{
        success: false,
        message: "Resource already exists",
        error: "Duplicate entry",
      });
    return;
  }

  // Prisma record not found
  if ((err as PrismaError).code === "P2025") {
    res
      .status(404)
      .json(<ApiResponse>{
        success: false,
        message: "Resource not found",
        error: "Not found",
      });
    return;
  }

  if (isConnectionClosedError(err)) {
    logger.error("Database connection error", { error: err.message, stack: err.stack });
    res.status(503).json(<ApiResponse>{
      success: false,
      message: "Database connection problem. Please try again.",
      error: "Database connection problem",
    });
    return;
  }

  logger.error("Unhandled error", { error: err.message, stack: err.stack });

  res.status(500).json(<ApiResponse>{
    success: false,
    message: "Internal server error",
    error:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Something went wrong",
  });
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  res
    .status(404)
    .json(<ApiResponse>{ success: false, message: "Route not found" });
};
