import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  OPENAI_API_KEY: z.string().min(1, "OPENAI_API_KEY is required"),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  MAX_TOOL_CALLS_PER_REQUEST: z.coerce.number().int().positive().default(5),
  MAX_SESSION_BUDGET_USD: z.coerce.number().positive().default(10000),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(100),
  BLOCKED_KEYWORDS: z.string().default("weapon,drugs,fraud,stolen card"),
  AUDIT_LOG_PATH: z.string().default("./logs/audit.ndjson")
});

export const config = envSchema.parse(process.env);

export const blockedKeywords = config.BLOCKED_KEYWORDS.split(",")
  .map((w) => w.trim().toLowerCase())
  .filter(Boolean);
