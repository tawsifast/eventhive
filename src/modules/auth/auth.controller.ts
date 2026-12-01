import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import { validateLogin, validateSignup } from "./auth.validation";

const signupUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const payload = validateSignup(req.body);
    const user = await authService.signupUserIntoDB(payload);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const payload = validateLogin(req.body);
    const result = await authService.loginUserFromDB(payload);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signupUser,
  loginUser,
};
