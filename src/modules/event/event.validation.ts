import type { ValidationErrorItem } from "../../types";
import { AppError } from "../../utils/AppError";
import type { ICreateEventPayload, IUpdateEventPayload } from "./event.interface";

const isNonEmptyString = (val: unknown): val is string =>
  typeof val === "string" && val.trim().length > 0;

export const validateCreateEvent = (body: unknown): ICreateEventPayload => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "Request body must be a JSON object" },
    ]);
  }

  const data = body as Record<string, unknown>;
  const errors: ValidationErrorItem[] = [];

  if (!isNonEmptyString(data.title)) {
    errors.push({ field: "title", message: "Title is required" });
  }
  if (!isNonEmptyString(data.description)) {
    errors.push({ field: "description", message: "Description is required" });
  }
  if (!isNonEmptyString(data.category)) {
    errors.push({ field: "category", message: "Category is required" });
  }
  if (!isNonEmptyString(data.date) || Number.isNaN(Date.parse(data.date))) {
    errors.push({ field: "date", message: "Valid date is required" });
  }
  if (!isNonEmptyString(data.location)) {
    errors.push({ field: "location", message: "Location is required" });
  }
  if (
    typeof data.total_seats !== "number" ||
    !Number.isInteger(data.total_seats) ||
    data.total_seats <= 0
  ) {
    errors.push({
      field: "total_seats",
      message: "total_seats must be an integer greater than 0",
    });
  }
  if (
    typeof data.price !== "number" ||
    !Number.isFinite(data.price) ||
    data.price < 0
  ) {
    errors.push({
      field: "price",
      message: "price must be a number 0 or greater",
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    title: (data.title as string).trim(),
    description: (data.description as string).trim(),
    category: (data.category as string).trim(),
    date: data.date as string,
    location: (data.location as string).trim(),
    total_seats: data.total_seats as number,
    price: data.price as number,
  };
};

export const validateUpdateEvent = (body: unknown): IUpdateEventPayload => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "Request body must be a JSON object" },
    ]);
  }

  const data = body as Record<string, unknown>;
  const payload: IUpdateEventPayload = {};
  const errors: ValidationErrorItem[] = [];

  if (data.title !== undefined) {
    if (!isNonEmptyString(data.title)) {
      errors.push({ field: "title", message: "Title must be a non-empty string" });
    } else {
      payload.title = data.title.trim();
    }
  }

  if (data.description !== undefined) {
    if (!isNonEmptyString(data.description)) {
      errors.push({
        field: "description",
        message: "Description must be a non-empty string",
      });
    } else {
      payload.description = data.description.trim();
    }
  }

  if (data.category !== undefined) {
    if (!isNonEmptyString(data.category)) {
      errors.push({
        field: "category",
        message: "Category must be a non-empty string",
      });
    } else {
      payload.category = data.category.trim();
    }
  }

  if (data.date !== undefined) {
    if (!isNonEmptyString(data.date) || Number.isNaN(Date.parse(data.date))) {
      errors.push({ field: "date", message: "Valid date is required" });
    } else {
      payload.date = data.date;
    }
  }

  if (data.location !== undefined) {
    if (!isNonEmptyString(data.location)) {
      errors.push({
        field: "location",
        message: "Location must be a non-empty string",
      });
    } else {
      payload.location = data.location.trim();
    }
  }

  if (data.total_seats !== undefined) {
    if (
      typeof data.total_seats !== "number" ||
      !Number.isInteger(data.total_seats) ||
      data.total_seats <= 0
    ) {
      errors.push({
        field: "total_seats",
        message: "total_seats must be an integer greater than 0",
      });
    } else {
      payload.total_seats = data.total_seats;
    }
  }

  if (data.price !== undefined) {
    if (
      typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0
    ) {
      errors.push({
        field: "price",
        message: "price must be a number 0 or greater",
      });
    } else {
      payload.price = data.price;
    }
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  if (Object.keys(payload).length === 0) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "At least one updatable field is required" },
    ]);
  }

  return payload;
};

