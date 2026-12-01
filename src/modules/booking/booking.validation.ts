import type { ValidationErrorItem } from "../../types";
import { AppError } from "../../utils/AppError";
import type { ICreateBookingPayload } from "./booking.interface";

export const validateCreateBooking = (body: unknown): ICreateBookingPayload => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "Request body must be a JSON object" },
    ]);
  }

  const data = body as Record<string, unknown>;
  const errors: ValidationErrorItem[] = [];

  if (
    typeof data.event_id !== "number" ||
    !Number.isInteger(data.event_id) ||
    data.event_id <= 0
  ) {
    errors.push({
      field: "event_id",
      message: "event_id must be a positive integer",
    });
  }

  if (
    typeof data.tickets_booked !== "number" ||
    !Number.isInteger(data.tickets_booked) ||
    data.tickets_booked <= 0
  ) {
    errors.push({
      field: "tickets_booked",
      message: "Must be at least 1",
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    event_id: data.event_id as number,
    tickets_booked: data.tickets_booked as number,
  };
};

