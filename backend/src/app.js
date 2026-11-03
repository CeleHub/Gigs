import crypto from "node:crypto";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";

const ROLES = ["fullstack", "frontend", "backend"];

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(100).optional(),
  role: z.enum(ROLES).optional(),
  source: z.string().trim().max(50).optional(),
  location: z.string().trim().max(100).optional(),
  remote: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "true")),
  days: z.coerce.number().int().min(1).max(365).optional(),
});

const jobId = z.coerce.number().int().positive();

const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();

const withoutEmpty = (query) =>
  Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ""));

export function createApp({ repository, sync, config, logger }) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);

  app.use((req, res, next) => {
    const started = process.hrtime.bigint();
    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
      logger.info(
        {
          method: req.method,
          path: req.path,
          status: res.statusCode,
          durationMs: Math.round(durationMs),
        },
        "request",
      );
    });
    next();
  });

  app.use(helmet());
  app.use(cors({ origin: config.allowedOrigins.length > 0 ? config.allowedOrigins : false }));

  const limiterOptions = { windowMs: 60000, standardHeaders: true, legacyHeaders: false };
  app.use("/api", rateLimit({ ...limiterOptions, limit: 120 }));
  const writeLimiter = rateLimit({ ...limiterOptions, limit: 5 });

  const adminDigest = config.apiAdminKey ? digest(config.apiAdminKey) : null;

  function requireAdmin(req, res, next) {
    if (!adminDigest) {
      res.status(503).json({ error: "Admin key not configured" });
      return;
    }
    const provided = digest(req.get("x-api-key") ?? "");
    if (!crypto.timingSafeEqual(provided, adminDigest)) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  }

  app.get("/api/health", async (req, res) => {
    try {
      res.json({ status: "ok", jobs: await repository.count() });
    } catch (error) {
      logger.error({ err: error }, "health check failed");
      res.status(503).json({ status: "error" });
    }
  });

  app.get("/api/jobs", async (req, res, next) => {
    try {
      const parsed = listQuery.safeParse(withoutEmpty(req.query));
      if (!parsed.success) {
        res.status(400).json({
          error: "Invalid query",
          details: parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }

      const { page, limit, ...filters } = parsed.data;
      const { rows, total } = await repository.list({
        ...filters,
        limit,
        offset: (page - 1) * limit,
      });

      res.json({
        data: rows,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/jobs/:id", async (req, res, next) => {
    try {
      const parsed = jobId.safeParse(req.params.id);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid job id" });
        return;
      }
      const job = await repository.get(parsed.data);
      if (!job) {
        res.status(404).json({ error: "Job not found" });
        return;
      }
      res.json({ data: job });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/facets", async (req, res, next) => {
    try {
      res.json({ data: await repository.facets() });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/sync", writeLimiter, requireAdmin, (req, res) => {
    const started = sync.start();
    res.status(started ? 202 : 409).json({ started, data: sync.status() });
  });

  app.get("/api/sync", requireAdmin, (req, res) => {
    res.json({ data: sync.status() });
  });

  app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((error, req, res, next) => {
    logger.error({ err: error }, "request failed");
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
