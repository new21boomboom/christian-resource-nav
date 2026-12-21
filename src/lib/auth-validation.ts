import { z } from "zod";

export const setupSchema = z.object({
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  password: z.string().min(10).max(200),
});

export function isAdminPassword(value: unknown, minLength: number): value is string {
  return typeof value === "string" && value.length >= minLength && value.length <= 200;
}
