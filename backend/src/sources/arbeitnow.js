import { fetchJson } from "../lib/http.js";
import { logger } from "../logger.js";

const BASE_URL = "https://www.arbeitnow.com/api/job-board-api";
const MAX_PAGES = 3;

export const arbeitnow = {
  name: "arbeitnow",
  isConfigured: () => true,

  async fetchJobs() {
    const jobs = [];

    for (let page = 1; page <= MAX_PAGES; page += 1) {
      let items;
      try {
        const body = await fetchJson(`${BASE_URL}?page=${page}`);
        items = Array.isArray(body?.data) ? body.data : [];
      } catch (error) {
        if (page === 1) throw error;
        logger.warn({ source: "arbeitnow", page, err: error.message }, "page failed");
        break;
      }
      if (items.length === 0) break;

      for (const item of items) {
        jobs.push({
          externalId: item.slug,
          title: item.title,
          company: item.company_name,
          location: item.location,
          remote: item.remote,
          jobType: Array.isArray(item.job_types) ? item.job_types.join(", ") : null,
          descriptionHtml: item.description,
          applyUrl: item.url,
          sourceUrl: item.url,
          tags: item.tags,
          postedAt: item.created_at,
        });
      }
    }

    return jobs;
  },
};
