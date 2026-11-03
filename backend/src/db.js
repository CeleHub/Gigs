import pg from "pg";
import { config } from "./config.js";

const { Pool } = pg;

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS jobs (
  id BIGSERIAL PRIMARY KEY,
  source TEXT NOT NULL,
  external_id TEXT NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  role_category TEXT NOT NULL CHECK (role_category IN ('fullstack', 'frontend', 'backend')),
  location TEXT,
  remote BOOLEAN NOT NULL DEFAULT FALSE,
  job_type TEXT,
  description TEXT,
  apply_url TEXT NOT NULL,
  source_url TEXT,
  salary_min DOUBLE PRECISION,
  salary_max DOUBLE PRECISION,
  salary_currency TEXT,
  salary_text TEXT,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  company_logo_url TEXT,
  posted_at TIMESTAMPTZ,
  first_seen_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL,
  UNIQUE (source, external_id)
);
CREATE INDEX IF NOT EXISTS jobs_posted_idx ON jobs (posted_at DESC);
CREATE INDEX IF NOT EXISTS jobs_last_seen_idx ON jobs (last_seen_at);
CREATE INDEX IF NOT EXISTS jobs_role_idx ON jobs (role_category);
`;

export async function migrate(pool) {
  await pool.query(SCHEMA_SQL);
}

export function openDatabase(connectionString = config.databaseUrl) {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Please provide a Neon PostgreSQL connection string in .env (e.g. postgresql://user:pass@ep-xyz.neon.tech/neondb?sslmode=require)",
    );
  }

  const isLocal =
    connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

  const pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  return pool;
}
