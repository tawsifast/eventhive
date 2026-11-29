import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type {
  ICreateEventPayload,
  IEvent,
  IEventWithOrganizer,
  IUpdateEventPayload,
} from "./event.interface";

const createEventIntoDB = async (
  payload: ICreateEventPayload,
  organizerId: number,
): Promise<IEvent> => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query<IEvent>(
    `
    INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *
    `,
    [title, description, category, date, location, total_seats, price, organizerId],
  );

  return result.rows[0]!;
};

const getAllEventsFromDB = async (search?: string): Promise<IEvent[]> => {
  if (search && search.trim().length > 0) {
    const result = await pool.query<IEvent>(
      `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${search.trim()}%`],
    );
    return result.rows;
  }

  const result = await pool.query<IEvent>(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getSingleEventFromDB = async (
  id: number,
): Promise<IEventWithOrganizer> => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      u.id AS org_id,
      u.name AS org_name,
      u.email AS org_email
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1
    `,
    [id],
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const row = result.rows[0];
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEventInDB = async (
  id: number,
  payload: IUpdateEventPayload,
  organizerId: number,
): Promise<IEvent> => {
  const existing = await pool.query<IEvent>(
    `SELECT * FROM events WHERE id = $1`,
    [id],
  );

  if (existing.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = existing.rows[0]!;
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  const pushField = (column: string, value: unknown) => {
    setClauses.push(`${column} = $${paramIndex}`);
    values.push(value);
    paramIndex += 1;
  };

  if (payload.title !== undefined) pushField("title", payload.title);
  if (payload.description !== undefined) pushField("description", payload.description);
  if (payload.category !== undefined) pushField("category", payload.category);
  if (payload.date !== undefined) pushField("date", payload.date);
  if (payload.location !== undefined) pushField("location", payload.location);
  if (payload.price !== undefined) pushField("price", payload.price);

  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query<{ sold: number }>(
      `
      SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );
    const sold = soldResult.rows[0]?.sold ?? 0;
    const newAvailableSeats = payload.total_seats - sold;

    if (newAvailableSeats < 0) {
      throw new AppError(
        400,
        "total_seats cannot be lower than tickets already sold",
      );
    }

    pushField("total_seats", payload.total_seats);
    pushField("available_seats", newAvailableSeats);
  }

  setClauses.push(`updated_at = NOW()`);
  values.push(id);

  const updated = await pool.query<IEvent>(
    `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
    `,
    values,
  );

  return updated.rows[0]!;
};

const deleteEventFromDB = async (
  id: number,
  organizerId: number,
): Promise<void> => {
  const existing = await pool.query<IEvent>(
    `SELECT * FROM events WHERE id = $1`,
    [id],
  );

  if (existing.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = existing.rows[0]!;
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const confirmedBookings = await pool.query(
    `
    SELECT 1 FROM bookings
    WHERE event_id = $1 AND status = 'confirmed'
    LIMIT 1
    `,
    [id],
  );

  if (confirmedBookings.rowCount && confirmedBookings.rowCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventFromDB,
};
