import type { Role, ValidationErrorItem } from "../../types";
import { AppError } from "../../utils/AppError";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";

const isNonEmptyString = (val: unknown): val is string =>
  typeof val === "string" && val.trim().length > 0;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateSignup = (body: unknown): ISignupPayload => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "Request body must be a JSON object" },
    ]);
  }

  const data = body as Record<string, unknown>;
  const errors: ValidationErrorItem[] = [];

  if (!isNonEmptyString(data.name)) {
    errors.push({ field: "name", message: "Name is required" });
  }

  if (!isNonEmptyString(data.email) || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }

  if (!isNonEmptyString(data.password) || data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }

  if (
    data.role !== undefined &&
    data.role !== "attendee" &&
    data.role !== "organizer"
  ) {
    errors.push({
      field: "role",
      message: "Role must be either attendee or organizer",
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const payload: ISignupPayload = {
    name: (data.name as string).trim(),
    email: (data.email as string).trim().toLowerCase(),
    password: data.password as string,
  };

  if (data.role !== undefined) {
    payload.role = data.role as Role;
  }

  return payload;
};

export const validateLogin = (body: unknown): ILoginPayload => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "Request body must be a JSON object" },
    ]);
  }

  const data = body as Record<string, unknown>;
  const errors: ValidationErrorItem[] = [];

  if (!isNonEmptyString(data.email) || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }

  if (!isNonEmptyString(data.password)) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    email: (data.email as string).trim().toLowerCase(),
    password: data.password as string,
  };
};
