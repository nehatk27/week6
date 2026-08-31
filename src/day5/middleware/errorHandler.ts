import type { Request, Response, NextFunction } from "express";
import { logError } from "../utils/logger";

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  logError("Request failed", {
    requestId: req.requestId,
    method: req.method,
    url: req.originalUrl,
    error: error instanceof Error ? error.message : "Unknown error",
  });

  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof NotFoundError) {
    res.status(404).json({
      error: error.message,
      statusCode: 404,
    });
    return;
  }

  if (error instanceof ForbiddenError) {
    res.status(403).json({
      error: "Forbidden",
      statusCode: 403,
    });
    return;
  }

  if (error instanceof Error && "status" in error && error.status === 413) {
    res.status(413).json({
      error: "Payload Too Large",
      statusCode: 413,
    });
    return;
  }

  res.status(500).json({
    error: "Internal Server Error",
    statusCode: 500,
  });
}
