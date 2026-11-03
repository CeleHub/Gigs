import { logger } from "../logger.js";

export function titleCase(slug) {
  return String(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function collectAll(name, targets, fetchOne) {
  const results = await Promise.allSettled(targets.map((target) => fetchOne(target)));
  const jobs = [];
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      for (const job of result.value) jobs.push(job);
      return;
    }
    failed += 1;
    logger.warn(
      { source: name, target: targets[index], err: result.reason?.message },
      "source target failed",
    );
  });

  if (targets.length > 0 && failed === targets.length) {
    throw new Error(`${name}: every request failed`);
  }
  return jobs;
}
