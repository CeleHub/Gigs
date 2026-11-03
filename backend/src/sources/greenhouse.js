import { config } from "../config.js";
import { fetchJson } from "../lib/http.js";
import { decodeEntities } from "../lib/text.js";
import { collectAll, titleCase } from "./collect.js";

async function fetchBoard(board) {
  const data = await fetchJson(
    `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`,
  );
  const items = Array.isArray(data?.jobs) ? data.jobs : [];

  return items.map((item) => ({
    externalId: `${board}-${item.id}`,
    title: item.title,
    company: item.company_name || titleCase(board),
    location: item.location?.name,
    descriptionHtml: decodeEntities(item.content),
    applyUrl: item.absolute_url,
    sourceUrl: item.absolute_url,
    postedAt: item.first_published || item.updated_at,
  }));
}

export const greenhouse = {
  name: "greenhouse",
  isConfigured: () => config.greenhouseBoards.length > 0,

  fetchJobs() {
    return collectAll("greenhouse", config.greenhouseBoards, fetchBoard);
  },
};
