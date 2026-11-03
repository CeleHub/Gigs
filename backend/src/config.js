import "dotenv/config";
import { z } from "zod";

const csv = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const flag = (value) => !/^(0|false|no|off)$/i.test(value.trim());

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  DATABASE_PATH: z.string().min(1).default("./data/jobs.db"),
  API_ADMIN_KEY: z.string().default(""),
  ALLOWED_ORIGINS: z.string().default("").transform(csv),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  SYNC_CRON: z.string().min(1).default("0 */6 * * *"),
  SYNC_ON_START: z.string().default("true").transform(flag),
  ENABLED_SOURCES: z.string().default("").transform(csv),
  GREENHOUSE_BOARDS: z.string().default("").transform(csv),
  LEVER_BOARDS: z.string().default("").transform(csv),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).default(15000),
  USER_AGENT: z.string().min(1).default("jobs-dashboard/1.0"),
  MAX_JOB_AGE_DAYS: z.coerce.number().int().min(1).default(60),
  JOB_STALE_AFTER_DAYS: z.coerce.number().int().min(1).default(14),
});

const environment = Object.fromEntries(
  Object.entries(process.env).filter(
    ([, value]) => value !== undefined && value !== "",
  ),
);

const parsed = schema.safeParse(environment);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

const env = parsed.data;

export const config = Object.freeze({
  nodeEnv: env.NODE_ENV,
  host: env.HOST,
  port: env.PORT,
  logLevel: env.LOG_LEVEL,
  databasePath: env.DATABASE_PATH,
  apiAdminKey: env.API_ADMIN_KEY,
  allowedOrigins: env.ALLOWED_ORIGINS,
  trustProxy: env.TRUST_PROXY,
  syncCron: env.SYNC_CRON,
  syncOnStart: env.SYNC_ON_START,
  enabledSources: env.ENABLED_SOURCES,
  greenhouseBoards: env.GREENHOUSE_BOARDS,
  leverBoards: env.LEVER_BOARDS,
  requestTimeoutMs: env.REQUEST_TIMEOUT_MS,
  userAgent: env.USER_AGENT,
  maxJobAgeDays: env.MAX_JOB_AGE_DAYS,
  jobStaleAfterDays: env.JOB_STALE_AFTER_DAYS,
});
