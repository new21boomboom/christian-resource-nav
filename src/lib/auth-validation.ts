import { z } from "zod";

export const setupSchema = z.object({
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  password: z.string().min(10).max(200),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(40),
  password: z.string().min(1).max(200),
});
