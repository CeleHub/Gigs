import { buildRecord } from "./lib/normalize.js";

const DAY_MS = 86400000;

export function createSyncService({
  repository,
  sources,
  logger,
  maxJobAgeDays,
  staleAfterDays,
}) {
  const state = { running: false, startedAt: null, lastReport: null };

  async function runSource(source) {
    const startedAt = Date.now();
    try {
      const raw = await source.fetchJobs();
      const cutoff = Date.now() - maxJobAgeDays * DAY_MS;
      const unique = new Map();
      let skipped = 0;
      let expired = 0;

      for (const item of raw) {
        const record = buildRecord(source.name, item);
        if (!record) {
          skipped += 1;
          continue;
        }
        if (record.postedAt && Date.parse(record.postedAt) < cutoff) {
          expired += 1;
          continue;
        }
        unique.set(record.externalId, record);
      }

      const records = [...unique.values()];
      const { inserted, updated } = await repository.upsertMany(records);

      return {
        source: source.name,
        status: raw.length === 0 ? "empty" : "ok",
        fetched: raw.length,
        matched: records.length,
        skipped,
        expired,
        inserted,
        updated,
        durationMs: Date.now() - startedAt,
      };
    } catch (error) {
      logger.error({ err: error, source: source.name }, "source sync failed");
      return {
        source: source.name,
        status: "failed",
        error: error.message,
        durationMs: Date.now() - startedAt,
      };
    }
  }

  async function runAll() {
    const startedAt = new Date();
    const results = await Promise.all(sources.map(runSource));

    let purged = 0;
    let purgeError = null;
    try {
      purged = await repository.purgeStale({
        maxAgeDays: maxJobAgeDays,
        unseenDays: staleAfterDays,
      });
    } catch (error) {
      purgeError = error.message;
      logger.error({ err: error }, "purge failed");
    }

    const finishedAt = new Date();
    return {
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      purged,
      purgeError,
      sources: results,
    };
  }

  function start() {
    if (state.running) return false;
    state.running = true;
    state.startedAt = new Date().toISOString();

    runAll()
      .then((report) => {
        state.lastReport = report;
        logger.info({ report }, "sync finished");
      })
      .catch((error) => {
        logger.error({ err: error }, "sync crashed");
      })
      .finally(() => {
        state.running = false;
        state.startedAt = null;
      });

    return true;
  }

  function status() {
    return {
      running: state.running,
      startedAt: state.startedAt,
      lastReport: state.lastReport,
    };
  }

  return { runSource, runAll, start, status };
}
