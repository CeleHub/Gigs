import { XMLParser } from "fast-xml-parser";
import { fetchText } from "../lib/http.js";
import { collectAll } from "./collect.js";

const FEEDS = [
  "https://weworkremotely.com/categories/remote-full-stack-programming-jobs.rss",
  "https://weworkremotely.com/categories/remote-front-end-programming-jobs.rss",
  "https://weworkremotely.com/categories/remote-back-end-programming-jobs.rss",
];

const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  trimValues: true,
});

function toArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function splitTitle(raw) {
  const text = String(raw ?? "");
  const index = text.indexOf(": ");
  if (index === -1) return { company: "", title: text };
  return { company: text.slice(0, index), title: text.slice(index + 2) };
}

function idFromLink(link) {
  try {
    return new URL(link).pathname.split("/").filter(Boolean).pop() ?? null;
  } catch {
    return null;
  }
}

async function fetchFeed(url) {
  const xml = await fetchText(url, {
    Accept: "application/rss+xml, application/xml, text/xml",
  });
  const items = toArray(parser.parse(xml)?.rss?.channel?.item);

  return items.map((item) => {
    const { company, title } = splitTitle(item.title);
    return {
      externalId: idFromLink(item.link),
      title,
      company,
      location: [item.region, item.country].filter(Boolean).join(", ") || "Anywhere",
      remote: true,
      jobType: item.type,
      descriptionHtml: item.description,
      applyUrl: item.link,
      sourceUrl: item.link,
      tags: item.skills,
      postedAt: item.pubDate,
    };
  });
}

export const weworkremotely = {
  name: "weworkremotely",
  isConfigured: () => true,

  fetchJobs() {
    return collectAll("weworkremotely", FEEDS, fetchFeed);
  },
};
