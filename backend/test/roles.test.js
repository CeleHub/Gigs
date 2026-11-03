import assert from "node:assert/strict";
import test from "node:test";
import { classifyRole } from "../src/lib/roles.js";

test("classifies the three target role families", () => {
  assert.equal(classifyRole("Senior Full Stack Engineer"), "fullstack");
  assert.equal(classifyRole("Fullstack Developer"), "fullstack");
  assert.equal(classifyRole("Front-End Developer (React)"), "frontend");
  assert.equal(classifyRole("Frontend Engineer"), "frontend");
  assert.equal(classifyRole("Back End Engineer"), "backend");
  assert.equal(classifyRole("Backend Developer, Payments"), "backend");
});

test("rejects unrelated and management titles", () => {
  assert.equal(classifyRole("Product Manager"), null);
  assert.equal(classifyRole("Engineering Manager, Backend"), null);
  assert.equal(classifyRole("Data Engineer"), null);
  assert.equal(classifyRole("Frontend Recruiter"), null);
  assert.equal(classifyRole(""), null);
});
