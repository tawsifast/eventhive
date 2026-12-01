import type { NextFunction, Request, Response } from "express";
import { getRequestUserId, parsePositiveIntId } from "../../utils/request";
import { bookingService } from "./booking.service";
import { validateCreateBooking } from "./booking.validation";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const attendeeId = getRequestUserId(req);
    const payload = validateCreateBooking(req.body);
    const booking = await bookingService.createBookingIntoDB(payload, attendeeId);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const attendeeId = getRequestUserId(req);
    const bookings = await bookingService.getUserBookingsFromDB(attendeeId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const bookingId = parsePositiveIntId(req.params.id as string | undefined);
    const attendeeId = getRequestUserId(req);
    const booking = await bookingService.cancelBookingInDB(bookingId, attendeeId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
