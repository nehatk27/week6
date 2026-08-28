import type { Request, Response, NextFunction } from "express";

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  console.error(error);

  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof Error) {
    const isNotFoundError = error.message.includes("not found");

    if (isNotFoundError) {
      res.status(404).json({
        error: error.message,
        statusCode: 404,
      });
      return;
    }

    res.status(500).json({
      error: error.message,
      statusCode: 500,
    });

    return;
  }

  res.status(500).json({
    error: "Internal Server Error",
    statusCode: 500,
  });
}
