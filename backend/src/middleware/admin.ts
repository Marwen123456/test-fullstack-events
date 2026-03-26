import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export function requireAdminKey(request: Request, response: Response, next: NextFunction) {
  const adminKey = request.header("x-admin-key");

  if (!adminKey || adminKey !== env.ADMIN_API_KEY) {
    return response.status(403).json({ message: "Admin access required." });
  }

  return next();
}
