import { fetchJson } from "../lib/http.js";

const URL = "https://remotive.com/api/remote-jobs?category=software-dev";

export const remotive = {
  name: "remotive",
  isConfigured: () => true,

  async fetchJobs() {
    const data = await fetchJson(URL);
    const items = Array.isArray(data?.jobs) ? data.jobs : [];

    return items.map((item) => ({
      externalId: String(item.id),
      title: item.title,
      company: item.company_name,
      location: item.candidate_required_location,
      remote: true,
      jobType: item.job_type,
      descriptionHtml: item.description,
      applyUrl: item.url,
      sourceUrl: item.url,
      salaryText: item.salary,
      tags: item.tags,
      companyLogoUrl: item.company_logo,
      postedAt: item.publication_date,
    }));
  },
};
