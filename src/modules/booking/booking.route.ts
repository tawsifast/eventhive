import { Router } from "express";
import { bookingController } from "./booking.controller";

const router = Router();

// TODO: Attach auth("attendee", "organizer") middleware once auth module is implemented
router.post("/", bookingController.createBooking);
router.get("/", bookingController.getUserBookings);
router.patch("/:id/cancel", bookingController.cancelBooking);

export const bookingRoute = router;
