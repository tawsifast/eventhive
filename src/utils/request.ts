import type { Request } from "express";
import { AppError } from "./AppError";

/**
 * Parses a route parameter as a positive integer, throwing 400 AppError if invalid.
 */
export const parsePositiveIntId = (rawId: string | undefined, field = "id"): number => {
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw new AppError(400, "Validation Error", [
      { field, message: `Invalid ${field}` },
    ]);
  }
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new AppError(400, "Validation Error", [
      { field, message: `Invalid ${field}` },
    ]);
  }
  return parsed;
};

/**
 * Resolves the current user id from req.user (set by auth middleware).
 * Temporary fallback to x-user-id header while auth middleware is deferred.
 */
export const getRequestUserId = (req: Request): number => {
  if (req.user?.id) {
    return req.user.id;
  }
  const headerId = req.headers["x-user-id"];
  if (typeof headerId === "string" && /^\d+$/.test(headerId)) {
    return Number(headerId);
  }
  throw new AppError(401, "Unauthorized access");
};
