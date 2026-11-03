import cron from "node-cron";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { openDatabase, migrate } from "./db.js";
import { logger } from "./logger.js";
import { createRepository } from "./repository.js";
import { activeSources } from "./sources/index.js";
import { createSyncService } from "./sync.js";

const db = openDatabase();
await migrate(db);

const repository = createRepository(db);
const sources = activeSources();

const sync = createSyncService({
  repository,
  sources,
  logger,
  maxJobAgeDays: config.maxJobAgeDays,
  staleAfterDays: config.jobStaleAfterDays,
});

const app = createApp({ repository, sync, config, logger });

let task = null;
if (config.syncCron.toLowerCase() !== "off") {
  if (!cron.validate(config.syncCron)) {
    logger.fatal({ expression: config.syncCron }, "SYNC_CRON is not a valid cron expression");
    process.exit(1);
  }
  task = cron.schedule(config.syncCron, () => {
    sync.start();
  });
}

if (!config.apiAdminKey) {
  logger.warn("API_ADMIN_KEY is not set, sync endpoints are disabled");
}

const server = app.listen(config.port, config.host, () => {
  logger.info(
    {
      host: config.host,
      port: config.port,
      sources: sources.map((source) => source.name),
      schedule: task ? config.syncCron : "off",
    },
    "api listening",
  );
  if (config.syncOnStart) sync.start();
});

function shutdown(signal) {
  logger.info({ signal }, "shutting down");
  if (task) task.stop();
  server.close(async () => {
    try {
      await db.end();
    } catch (error) {
      logger.error({ err: error }, "database close failed");
    }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
