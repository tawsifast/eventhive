import type { Role } from "../../types";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export type ISignupResponse = Omit<IUser, "password">;

export interface ILoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  };
}
