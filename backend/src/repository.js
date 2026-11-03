const LIKE_SPECIAL = /[\\%_]/g;

const toLike = (value) => `%${value.replace(LIKE_SPECIAL, (char) => `\\${char}`)}%`;

const UPSERT = `
  INSERT INTO jobs (
    source, external_id, title, company, role_category, location, remote, job_type,
    description, apply_url, source_url, salary_min, salary_max, salary_currency,
    salary_text, tags, company_logo_url, posted_at, first_seen_at, last_seen_at
  ) VALUES (
    @source, @externalId, @title, @company, @roleCategory, @location, @remote, @jobType,
    @description, @applyUrl, @sourceUrl, @salaryMin, @salaryMax, @salaryCurrency,
    @salaryText, @tags, @companyLogoUrl, @postedAt, @seenAt, @seenAt
  )
  ON CONFLICT (source, external_id) DO UPDATE SET
    title = excluded.title,
    company = excluded.company,
    role_category = excluded.role_category,
    location = excluded.location,
    remote = excluded.remote,
    job_type = excluded.job_type,
    description = excluded.description,
    apply_url = excluded.apply_url,
    source_url = excluded.source_url,
    salary_min = excluded.salary_min,
    salary_max = excluded.salary_max,
    salary_currency = excluded.salary_currency,
    salary_text = excluded.salary_text,
    tags = excluded.tags,
    company_logo_url = excluded.company_logo_url,
    posted_at = COALESCE(jobs.posted_at, excluded.posted_at),
    last_seen_at = excluded.last_seen_at
`;

function toParams(job, seenAt) {
  return {
    source: job.source,
    externalId: job.externalId,
    title: job.title,
    company: job.company,
    roleCategory: job.roleCategory,
    location: job.location,
    remote: job.remote ? 1 : 0,
    jobType: job.jobType,
    description: job.description,
    applyUrl: job.applyUrl,
    sourceUrl: job.sourceUrl,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    salaryText: job.salaryText,
    tags: JSON.stringify(job.tags),
    companyLogoUrl: job.companyLogoUrl,
    postedAt: job.postedAt,
    seenAt,
  };
}

function mapRow(row) {
  return {
    id: row.id,
    source: row.source,
    title: row.title,
    company: row.company,
    roleCategory: row.role_category,
    location: row.location,
    remote: row.remote === 1,
    jobType: row.job_type,
    description: row.description,
    applyUrl: row.apply_url,
    sourceUrl: row.source_url,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    salaryCurrency: row.salary_currency,
    salaryText: row.salary_text,
    tags: JSON.parse(row.tags),
    companyLogoUrl: row.company_logo_url,
    postedAt: row.posted_at,
    firstSeenAt: row.first_seen_at,
    lastSeenAt: row.last_seen_at,
  };
}

function buildFilter(filters) {
  const clauses = [];
  const params = {};

  if (filters.role) {
    clauses.push("role_category = @role");
    params.role = filters.role;
  }
  if (filters.source) {
    clauses.push("source = @source");
    params.source = filters.source;
  }
  if (filters.remote !== undefined) {
    clauses.push("remote = @remote");
    params.remote = filters.remote ? 1 : 0;
  }
  if (filters.location) {
    clauses.push("location LIKE @location ESCAPE '\\'");
    params.location = toLike(filters.location);
  }
  if (filters.q) {
    clauses.push(
      "(title LIKE @q ESCAPE '\\' OR company LIKE @q ESCAPE '\\' OR description LIKE @q ESCAPE '\\')",
    );
    params.q = toLike(filters.q);
  }
  if (filters.days) {
    clauses.push("COALESCE(posted_at, first_seen_at) >= @since");
    params.since = new Date(Date.now() - filters.days * 86400000).toISOString();
  }

  return {
    where: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export function createRepository(db) {
  const exists = db.prepare(
    "SELECT 1 FROM jobs WHERE source = ? AND external_id = ?",
  );
  const upsert = db.prepare(UPSERT);

  const upsertMany = db.transaction((jobs, seenAt) => {
    let inserted = 0;
    let updated = 0;
    for (const job of jobs) {
      const known = exists.get(job.source, job.externalId) !== undefined;
      upsert.run(toParams(job, seenAt));
      if (known) updated += 1;
      else inserted += 1;
    }
    return { inserted, updated };
  });

  return {
    upsertMany(jobs, seenAt = new Date().toISOString()) {
      return upsertMany(jobs, seenAt);
    },

    list(filters) {
      const { where, params } = buildFilter(filters);
      const total = db
        .prepare(`SELECT COUNT(*) AS total FROM jobs ${where}`)
        .get(params).total;
      const rows = db
        .prepare(
          `SELECT * FROM jobs ${where}
           ORDER BY COALESCE(posted_at, first_seen_at) DESC, id DESC
           LIMIT @limit OFFSET @offset`,
        )
        .all({ ...params, limit: filters.limit, offset: filters.offset });
      return { rows: rows.map(mapRow), total };
    },

    get(id) {
      const row = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
      return row ? mapRow(row) : null;
    },

    count() {
      return db.prepare("SELECT COUNT(*) AS total FROM jobs").get().total;
    },

    facets() {
      const sources = db
        .prepare(
          "SELECT source AS name, COUNT(*) AS count FROM jobs GROUP BY source ORDER BY count DESC",
        )
        .all();
      const roles = db
        .prepare(
          "SELECT role_category AS name, COUNT(*) AS count FROM jobs GROUP BY role_category ORDER BY count DESC",
        )
        .all();
      const total = sources.reduce((sum, entry) => sum + entry.count, 0);
      return { sources, roles, total };
    },

    purgeStale({ maxAgeDays, unseenDays }) {
      const now = Date.now();
      const result = db
        .prepare(
          `DELETE FROM jobs
           WHERE last_seen_at < @seenCutoff
              OR (posted_at IS NOT NULL AND posted_at < @postedCutoff)`,
        )
        .run({
          seenCutoff: new Date(now - unseenDays * 86400000).toISOString(),
          postedCutoff: new Date(now - maxAgeDays * 86400000).toISOString(),
        });
      return result.changes;
    },
  };
}
