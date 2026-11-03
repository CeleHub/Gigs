import assert from "node:assert/strict";
import test from "node:test";
import { newDb } from "pg-mem";
import { SCHEMA_SQL } from "../src/db.js";
import { buildRecord } from "../src/lib/normalize.js";
import { createRepository } from "../src/repository.js";

function record(overrides = {}) {
  return buildRecord("remoteok", {
    externalId: "1",
    title: "Senior Backend Engineer",
    company: "Acme",
    location: "Remote",
    applyUrl: "https://acme.example/jobs/1",
    postedAt: "2026-10-01T00:00:00Z",
    tags: ["node"],
    ...overrides,
  });
}

async function setup() {
  const db = newDb();
  const { Pool } = db.adapters.createPg();
  const pool = new Pool();
  await pool.query(SCHEMA_SQL);
  return createRepository(pool);
}

test("upsert inserts once and updates afterwards", async () => {
  const repository = await setup();
  assert.deepEqual(await repository.upsertMany([record()]), { inserted: 1, updated: 0 });
  assert.deepEqual(
    await repository.upsertMany([record({ title: "Staff Backend Engineer" })]),
    { inserted: 0, updated: 1 },
  );

  const { rows, total } = await repository.list({ limit: 10, offset: 0 });
  assert.equal(total, 1);
  assert.equal(rows[0].title, "Staff Backend Engineer");
  assert.equal(rows[0].applyUrl, "https://acme.example/jobs/1");
});

test("list filters by role, remote flag and text", async () => {
  const repository = await setup();
  await repository.upsertMany([
    record(),
    record({
      externalId: "2",
      title: "Frontend Developer",
      company: "Globex",
      location: "Berlin",
      applyUrl: "https://globex.example/jobs/2",
    }),
  ]);

  const frontend = await repository.list({ role: "frontend", limit: 10, offset: 0 });
  assert.equal(frontend.total, 1);
  assert.equal(frontend.rows[0].company, "Globex");

  const remote = await repository.list({ remote: true, limit: 10, offset: 0 });
  assert.equal(remote.total, 1);
  assert.equal(remote.rows[0].company, "Acme");

  const search = await repository.list({ q: "glob", limit: 10, offset: 0 });
  assert.equal(search.total, 1);
});

test("purge removes jobs that have not been seen recently", async () => {
  const repository = await setup();
  await repository.upsertMany([record()], "2020-01-01T00:00:00.000Z");
  assert.equal(await repository.purgeStale({ maxAgeDays: 60, unseenDays: 14 }), 1);
  assert.equal(await repository.count(), 0);
});
