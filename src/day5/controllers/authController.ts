import type { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/authService";

export async function registerController(
  req: Request,
  res: Response,
): Promise<void> {
  const { name, email, password } = req.body;

  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }

  try {
    const newUser = await registerUser(
      name.trim(),
      email.trim().toLowerCase(),
      password,
    );
    res.status(201).json(newUser);
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      res.status(409).json({
        error: "Email already registered",
        statusCode: 409,
      });
      return;
    }
    throw error;
  }
}

export async function loginController(
  req: Request,
  res: Response,
): Promise<void> {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }
  try {
    const user = await loginUser(email.trim().toLowerCase(), password);
    res.status(200).json(user);
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      res.status(401).json({
        error: "Invalid email or password",
        statusCode: 401,
      });
      return;
    }
    throw error;
  }
}

export async function getCurrentUserController(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      error: "Unauthorized",
      statusCode: 401,
    });
    return;
  }

  const currentUser = await getCurrentUser(req.user.userId);
  res.status(200).json(currentUser);
}
