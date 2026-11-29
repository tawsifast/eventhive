import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

interface PgError extends Error {
  code?: string;
}

const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  const pgErr = err as PgError;
  if (pgErr?.code === "23505") {
    res.status(409).json({
      success: false,
      message: "Resource already exists",
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export default errorMiddleware;
