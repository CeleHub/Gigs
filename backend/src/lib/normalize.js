import { classifyRole } from "./roles.js";
import { clean, cleanBlock, htmlToText, truncate } from "./text.js";

const MAX_DESCRIPTION = 20000;
const MAX_TAGS = 15;
const MAX_TAG_LENGTH = 40;
const REMOTE_HINT = /\b(remote|anywhere|worldwide)\b/i;
const WITHOUT_ZONE = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

export function toIso(value) {
  if (value === null || value === undefined || value === "") return null;

  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "number") {
    date = new Date(value < 1e12 ? value * 1000 : value);
  } else {
    const text = String(value).trim();
    if (/^\d+$/.test(text)) return toIso(Number(text));
    date = new Date(WITHOUT_ZONE.test(text) ? `${text.replace(" ", "T")}Z` : text);
  }

  const time = date.getTime();
  if (Number.isNaN(time)) return null;
  return new Date(Math.min(time, Date.now())).toISOString();
}

export function normalizeUrl(value) {
  const text = clean(value);
  if (!text) return null;

  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  url.hash = "";
  url.username = "";
  url.password = "";
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith("utm_")) url.searchParams.delete(key);
  }
  return url.toString();
}

function amount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function normalizeTags(value) {
  const list = Array.isArray(value) ? value : String(value ?? "").split(",");
  const seen = new Set();
  for (const item of list) {
    const tag = clean(item)?.toLowerCase();
    if (tag && tag.length <= MAX_TAG_LENGTH) seen.add(tag);
    if (seen.size >= MAX_TAGS) break;
  }
  return [...seen];
}

export function buildRecord(source, raw) {
  const title = clean(raw.title);
  const company = clean(raw.company);
  const externalId = clean(raw.externalId);
  const applyUrl = normalizeUrl(raw.applyUrl);
  if (!title || !company || !externalId || !applyUrl) return null;

  const roleCategory = classifyRole(title);
  if (!roleCategory) return null;

  let salaryMin = amount(raw.salaryMin);
  let salaryMax = amount(raw.salaryMax);
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    [salaryMin, salaryMax] = [salaryMax, salaryMin];
  }
  const hasSalary = salaryMin !== null || salaryMax !== null;

  const location = clean(raw.location);
  const description = raw.descriptionHtml
    ? htmlToText(raw.descriptionHtml)
    : cleanBlock(raw.descriptionText);

  return {
    source,
    externalId,
    title,
    company,
    roleCategory,
    location,
    remote: Boolean(raw.remote) || REMOTE_HINT.test(location ?? ""),
    jobType: clean(raw.jobType)?.replace(/_/g, " ").toLowerCase() ?? null,
    description: description ? truncate(description, MAX_DESCRIPTION) : null,
    applyUrl,
    sourceUrl: normalizeUrl(raw.sourceUrl),
    salaryMin,
    salaryMax,
    salaryCurrency: hasSalary ? (clean(raw.salaryCurrency)?.toUpperCase() ?? null) : null,
    salaryText: clean(raw.salaryText),
    tags: normalizeTags(raw.tags),
    companyLogoUrl: normalizeUrl(raw.companyLogoUrl),
    postedAt: toIso(raw.postedAt),
  };
}
