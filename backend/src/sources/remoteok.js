import { fetchJson } from "../lib/http.js";

const URL = "https://remoteok.com/api";

export const remoteok = {
  name: "remoteok",
  isConfigured: () => true,

  async fetchJobs() {
    const data = await fetchJson(URL);
    const items = Array.isArray(data) ? data : [];

    return items
      .filter((item) => item && item.id && item.position)
      .map((item) => ({
        externalId: String(item.id),
        title: item.position,
        company: item.company,
        location: item.location || "Remote",
        remote: true,
        descriptionHtml: item.description,
        applyUrl: item.apply_url || item.url,
        sourceUrl: item.url,
        salaryMin: item.salary_min,
        salaryMax: item.salary_max,
        salaryCurrency: item.salary_min || item.salary_max ? "USD" : null,
        tags: item.tags,
        companyLogoUrl: item.logo,
        postedAt: item.date || item.epoch,
      }));
  },
};
