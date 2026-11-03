import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { config } from "./config.js";

const MIGRATIONS = [
  `
  CREATE TABLE jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    external_id TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    role_category TEXT NOT NULL CHECK (role_category IN ('fullstack', 'frontend', 'backend')),
    location TEXT,
    remote INTEGER NOT NULL DEFAULT 0 CHECK (remote IN (0, 1)),
    job_type TEXT,
    description TEXT,
    apply_url TEXT NOT NULL,
    source_url TEXT,
    salary_min REAL,
    salary_max REAL,
    salary_currency TEXT,
    salary_text TEXT,
    tags TEXT NOT NULL DEFAULT '[]',
    company_logo_url TEXT,
    posted_at TEXT,
    first_seen_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    UNIQUE (source, external_id)
  );
  CREATE INDEX jobs_posted_idx ON jobs (posted_at DESC);
  CREATE INDEX jobs_last_seen_idx ON jobs (last_seen_at);
  CREATE INDEX jobs_role_idx ON jobs (role_category);
  `,
];

function migrate(db) {
  const current = db.pragma("user_version", { simple: true });
  for (let version = current; version < MIGRATIONS.length; version += 1) {
    db.transaction(() => {
      db.exec(MIGRATIONS[version]);
      db.pragma(`user_version = ${version + 1}`);
    })();
  }
}

export function openDatabase(file = config.databasePath) {
  if (file !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  }
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}
