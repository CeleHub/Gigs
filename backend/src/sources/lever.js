import { config } from "../config.js";
import { fetchJson } from "../lib/http.js";
import { htmlToText } from "../lib/text.js";
import { collectAll, titleCase } from "./collect.js";

function describe(item) {
  const lists = (item.lists ?? []).map(
    (list) => `${list.text}\n${htmlToText(list.content) ?? ""}`,
  );
  return [item.descriptionPlain, ...lists, item.additionalPlain]
    .filter(Boolean)
    .join("\n\n");
}

async function fetchBoard(board) {
  const data = await fetchJson(
    `https://api.lever.co/v0/postings/${encodeURIComponent(board)}?mode=json`,
  );
  const items = Array.isArray(data) ? data : [];

  return items.map((item) => ({
    externalId: `${board}-${item.id}`,
    title: item.text,
    company: titleCase(board),
    location: item.categories?.location || item.categories?.allLocations?.join("; "),
    remote: item.workplaceType === "remote",
    jobType: item.categories?.commitment,
    descriptionText: describe(item),
    applyUrl: item.applyUrl || item.hostedUrl,
    sourceUrl: item.hostedUrl,
    salaryMin: item.salaryRange?.min,
    salaryMax: item.salaryRange?.max,
    salaryCurrency: item.salaryRange?.currency,
    tags: item.categories?.team ? [item.categories.team] : [],
    postedAt: item.createdAt,
  }));
}

export const lever = {
  name: "lever",
  isConfigured: () => config.leverBoards.length > 0,

  fetchJobs() {
    return collectAll("lever", config.leverBoards, fetchBoard);
  },
};
