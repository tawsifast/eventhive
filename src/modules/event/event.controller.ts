import type { NextFunction, Request, Response } from "express";
import { getRequestUserId, parsePositiveIntId } from "../../utils/request";
import { eventService } from "./event.service";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";

const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizerId = getRequestUserId(req);
    const payload = validateCreateEvent(req.body);
    const event = await eventService.createEventIntoDB(payload, organizerId);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const events = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parsePositiveIntId(req.params.id as string | undefined);
    const event = await eventService.getSingleEventFromDB(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parsePositiveIntId(req.params.id as string | undefined);
    const organizerId = getRequestUserId(req);
    const payload = validateUpdateEvent(req.body);
    const event = await eventService.updateEventInDB(id, payload, organizerId);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parsePositiveIntId(req.params.id as string | undefined);
    const organizerId = getRequestUserId(req);
    await eventService.deleteEventFromDB(id, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
