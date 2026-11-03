const UPSERT = `
  INSERT INTO jobs (
    source, external_id, title, company, role_category, location, remote, job_type,
    description, apply_url, source_url, salary_min, salary_max, salary_currency,
    salary_text, tags, company_logo_url, posted_at, first_seen_at, last_seen_at
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8,
    $9, $10, $11, $12, $13, $14,
    $15, $16, $17, $18, $19, $19
  )
  ON CONFLICT (source, external_id) DO UPDATE SET
    title = EXCLUDED.title,
    company = EXCLUDED.company,
    role_category = EXCLUDED.role_category,
    location = EXCLUDED.location,
    remote = EXCLUDED.remote,
    job_type = EXCLUDED.job_type,
    description = EXCLUDED.description,
    apply_url = EXCLUDED.apply_url,
    source_url = EXCLUDED.source_url,
    salary_min = EXCLUDED.salary_min,
    salary_max = EXCLUDED.salary_max,
    salary_currency = EXCLUDED.salary_currency,
    salary_text = EXCLUDED.salary_text,
    tags = EXCLUDED.tags,
    company_logo_url = EXCLUDED.company_logo_url,
    posted_at = COALESCE(jobs.posted_at, EXCLUDED.posted_at),
    last_seen_at = EXCLUDED.last_seen_at
`;

function toValues(job, seenAt) {
  return [
    job.source,
    job.externalId,
    job.title,
    job.company,
    job.roleCategory,
    job.location,
    Boolean(job.remote),
    job.jobType,
    job.description,
    job.applyUrl,
    job.sourceUrl,
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency,
    job.salaryText,
    JSON.stringify(job.tags ?? []),
    job.companyLogoUrl,
    job.postedAt ? new Date(job.postedAt).toISOString() : null,
    new Date(seenAt).toISOString(),
  ];
}

function mapRow(row) {
  let tags = [];
  if (Array.isArray(row.tags)) {
    tags = row.tags;
  } else if (typeof row.tags === "string") {
    try {
      tags = JSON.parse(row.tags);
    } catch {
      tags = [];
    }
  }

  return {
    id: Number(row.id),
    source: row.source,
    title: row.title,
    company: row.company,
    roleCategory: row.role_category,
    location: row.location,
    remote: Boolean(row.remote),
    jobType: row.job_type,
    description: row.description,
    applyUrl: row.apply_url,
    sourceUrl: row.source_url,
    salaryMin: row.salary_min !== null && row.salary_min !== undefined ? Number(row.salary_min) : null,
    salaryMax: row.salary_max !== null && row.salary_max !== undefined ? Number(row.salary_max) : null,
    salaryCurrency: row.salary_currency,
    salaryText: row.salary_text,
    tags,
    companyLogoUrl: row.company_logo_url,
    postedAt: row.posted_at ? new Date(row.posted_at).toISOString() : null,
    firstSeenAt: new Date(row.first_seen_at).toISOString(),
    lastSeenAt: new Date(row.last_seen_at).toISOString(),
  };
}

function buildFilter(filters) {
  const clauses = [];
  const values = [];

  if (filters.role) {
    values.push(filters.role);
    clauses.push(`role_category = $${values.length}`);
  }
  if (filters.source) {
    values.push(filters.source);
    clauses.push(`source = $${values.length}`);
  }
  if (filters.remote !== undefined) {
    values.push(Boolean(filters.remote));
    clauses.push(`remote = $${values.length}`);
  }
  if (filters.location) {
    values.push(`%${filters.location.replace(/[\\%_]/g, "\\$&")}%`);
    clauses.push(`location ILIKE $${values.length}`);
  }
  if (filters.q) {
    values.push(`%${filters.q.replace(/[\\%_]/g, "\\$&")}%`);
    clauses.push(
      `(title ILIKE $${values.length} OR company ILIKE $${values.length} OR description ILIKE $${values.length})`,
    );
  }
  if (filters.days) {
    values.push(new Date(Date.now() - filters.days * 86400000).toISOString());
    clauses.push(`COALESCE(posted_at, first_seen_at) >= $${values.length}`);
  }

  return {
    where: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    values,
  };
}

export function createRepository(pool) {
  return {
    async upsertMany(jobs, seenAt = new Date().toISOString()) {
      if (jobs.length === 0) return { inserted: 0, updated: 0 };

      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        let inserted = 0;
        let updated = 0;

        for (const job of jobs) {
          const check = await client.query(
            "SELECT 1 FROM jobs WHERE source = $1 AND external_id = $2",
            [job.source, job.externalId],
          );
          const known = check.rowCount > 0;
          await client.query(UPSERT, toValues(job, seenAt));
          if (known) updated += 1;
          else inserted += 1;
        }

        await client.query("COMMIT");
        return { inserted, updated };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },

    async list(filters) {
      const { where, values } = buildFilter(filters);
      const totalResult = await pool.query(
        `SELECT COUNT(*)::int AS total FROM jobs ${where}`,
        values,
      );
      const total = totalResult.rows[0]?.total ?? 0;

      const limitIdx = values.length + 1;
      const offsetIdx = values.length + 2;
      const queryValues = [...values, filters.limit, filters.offset];

      const rowsResult = await pool.query(
        `SELECT * FROM jobs ${where}
         ORDER BY COALESCE(posted_at, first_seen_at) DESC, id DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        queryValues,
      );

      return { rows: rowsResult.rows.map(mapRow), total };
    },

    async get(id) {
      const result = await pool.query("SELECT * FROM jobs WHERE id = $1", [id]);
      return result.rows[0] ? mapRow(result.rows[0]) : null;
    },

    async count() {
      const result = await pool.query("SELECT COUNT(*)::int AS total FROM jobs");
      return result.rows[0]?.total ?? 0;
    },

    async facets() {
      const sourcesResult = await pool.query(
        "SELECT source AS name, COUNT(*)::int AS count FROM jobs GROUP BY source ORDER BY count DESC",
      );
      const rolesResult = await pool.query(
        "SELECT role_category AS name, COUNT(*)::int AS count FROM jobs GROUP BY role_category ORDER BY count DESC",
      );

      const sources = sourcesResult.rows;
      const roles = rolesResult.rows;
      const total = sources.reduce((sum, entry) => sum + entry.count, 0);

      return { sources, roles, total };
    },

    async purgeStale({ maxAgeDays, unseenDays }) {
      const now = Date.now();
      const seenCutoff = new Date(now - unseenDays * 86400000).toISOString();
      const postedCutoff = new Date(now - maxAgeDays * 86400000).toISOString();

      const result = await pool.query(
        `DELETE FROM jobs
         WHERE last_seen_at < $1
            OR (posted_at IS NOT NULL AND posted_at < $2)`,
        [seenCutoff, postedCutoff],
      );

      return result.rowCount ?? 0;
    },
  };
}
