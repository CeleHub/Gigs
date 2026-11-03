import assert from "node:assert/strict";
import test from "node:test";
import { buildRecord, normalizeUrl, toIso } from "../src/lib/normalize.js";

const base = {
  externalId: "9",
  title: "Full-Stack Developer",
  company: " Acme ",
  applyUrl: "https://acme.example/apply?utm_source=x&id=2#top",
};

test("builds a clean record from a matching job", () => {
  const record = buildRecord("remotive", {
    ...base,
    descriptionHtml: "<h2>About</h2><p>Build things &amp; ship.</p>",
    tags: ["React", "react", "Node"],
    jobType: "full_time",
  });

  assert.equal(record.roleCategory, "fullstack");
  assert.equal(record.company, "Acme");
  assert.equal(record.applyUrl, "https://acme.example/apply?id=2");
  assert.equal(record.jobType, "full time");
  assert.deepEqual(record.tags, ["react", "node"]);
  assert.match(record.description, /About/);
  assert.ok(record.description.includes("Build things & ship."));
});

test("rejects jobs without an apply link or a matching role", () => {
  assert.equal(buildRecord("remotive", { ...base, applyUrl: "" }), null);
  assert.equal(buildRecord("remotive", { ...base, applyUrl: "javascript:alert(1)" }), null);
  assert.equal(buildRecord("remotive", { ...base, title: "Product Manager" }), null);
});

test("timestamps without a zone are read as UTC and never in the future", () => {
  assert.equal(toIso("2026-10-01T10:00:00"), "2026-10-01T10:00:00.000Z");
  assert.equal(toIso("not a date"), null);
  assert.ok(Date.parse(toIso(Date.now() + 86400000)) <= Date.now());
});

test("only http and https urls are accepted", () => {
  assert.equal(normalizeUrl("mailto:hr@acme.example"), null);
  assert.equal(normalizeUrl("https://acme.example/jobs/1/"), "https://acme.example/jobs/1/");
});
