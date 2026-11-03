import { buildRecord } from "./lib/normalize.js";
import { logger } from "./logger.js";
import { openDatabase, migrate } from "./db.js";
import { config } from "./config.js";
import { createRepository } from "./repository.js";
import { createSyncService } from "./sync.js";
import { activeSources, findSource } from "./sources/index.js";

function usage() {
  console.error("Usage: node src/cli.js sync [source] | probe <source>");
  return 2;
}

async function probe(name) {
  const source = name ? findSource(name) : null;
  if (!source) return usage();
  if (!source.isConfigured()) {
    console.error(`${name} is not configured`);
    return 2;
  }

  const raw = await source.fetchJobs();
  const records = raw.map((item) => buildRecord(source.name, item)).filter(Boolean);

  console.log(
    JSON.stringify(
      {
        source: source.name,
        fetched: raw.length,
        matched: records.length,
        sample: records.slice(0, 3).map((record) => ({
          title: record.title,
          company: record.company,
          location: record.location,
          applyUrl: record.applyUrl,
          postedAt: record.postedAt,
        })),
      },
      null,
      2,
    ),
  );
  return 0;
}

async function sync(name) {
  const selected = name ? findSource(name) : null;
  if (name && !selected) return usage();

  const db = openDatabase();
  await migrate(db);
  try {
    const service = createSyncService({
      repository: createRepository(db),
      sources: selected ? [selected] : activeSources(),
      logger,
      maxJobAgeDays: config.maxJobAgeDays,
      staleAfterDays: config.jobStaleAfterDays,
    });

    const report = selected
      ? await service.runSource(selected)
      : await service.runAll();
    console.log(JSON.stringify(report, null, 2));

    const failed = selected
      ? report.status === "failed"
      : report.sources.some((entry) => entry.status === "failed");
    return failed ? 1 : 0;
  } finally {
    await db.end();
  }
}

const [command, target] = process.argv.slice(2);
const handlers = { probe, sync };
const handler = handlers[command];

const code = handler
  ? await handler(target).catch((error) => {
      logger.error({ err: error }, "command failed");
      return 1;
    })
  : usage();

process.exit(code);
