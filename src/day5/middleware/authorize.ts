import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../types/auth";

export function authorize(...allowedRoles: UserRole[]) {
  return function (req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
      res.status(401).json({
        error: "Unauthorized",
        statusCode: 401,
      });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: "Forbidden",
        statusCode: 403,
      });
      return;
    }
    next();
  };
}
