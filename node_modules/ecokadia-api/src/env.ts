import { z } from 'zod';
import * as dotenv from 'dotenv';
dotenv.config({ override: true });

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.string().default('3001'),
  BETTER_AUTH_SECRET: z.string(),
  BETTER_AUTH_URL: z.string().url(),
  FRONTEND_URL: z.string().url(),
});

export const env = envSchema.parse(process.env);
