import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type {
  ILoginPayload,
  ILoginResponse,
  ISignupPayload,
  ISignupResponse,
  IUser,
} from "./auth.interface";

const signupUserIntoDB = async (
  payload: ISignupPayload,
): Promise<ISignupResponse> => {
  const { name, email, password, role } = payload;

  const existing = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );

  if (existing.rowCount && existing.rowCount > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query<ISignupResponse>(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role ?? null],
  );

  return result.rows[0]!;
};

const loginUserFromDB = async (
  payload: ILoginPayload,
): Promise<ILoginResponse> => {
  const { email, password } = payload;

  const result = await pool.query<IUser>(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email],
  );

  if (result.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0]!;
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const signOptions: SignOptions = {
    expiresIn: config.jwt_expires_in as Exclude<
      SignOptions["expiresIn"],
      undefined
    >,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, signOptions);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserFromDB,
};
