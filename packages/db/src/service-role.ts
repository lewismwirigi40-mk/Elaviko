import "./env.js";
import { PrismaClient } from "@prisma/client";

export const serviceDb = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});