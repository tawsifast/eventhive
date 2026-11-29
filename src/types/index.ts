export type Role = "attendee" | "organizer";

export interface JwtUserPayload {
  id: number;
  role: Role;
}

export interface ValidationErrorItem {
  field: string;
  message: string;
}
