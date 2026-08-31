import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      error: "Unauthorized",
      statusCode: 401,
    });
    return;
  }

  const token = authHeader.substring(7);

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      res.status(401).json({
        error: "Unauthorized",
        statusCode: 401,
      });
      return;
    }

    req.user = decoded as Request["user"];

    next();
  } catch {
    res.status(401).json({
      error: "Unauthorized",
      statusCode: 401,
    });
  }
}
