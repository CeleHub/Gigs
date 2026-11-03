import { ROLES, type JobFilters, type RoleCategory } from "./types";

type RawParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined): string | undefined {
  const picked = Array.isArray(value) ? value[0] : value;
  const trimmed = picked?.trim();
  return trimmed ? trimmed : undefined;
}

export function parseFilters(params: RawParams): JobFilters {
  const role = single(params.role);
  const remote = single(params.remote);
  const days = Number(single(params.days));
  const page = Number(single(params.page));

  return {
    q: single(params.q),
    role: ROLES.includes(role as RoleCategory) ? (role as RoleCategory) : undefined,
    source: single(params.source),
    location: single(params.location),
    remote: remote === "true" || remote === "false" ? remote : undefined,
    days: Number.isInteger(days) && days > 0 ? days : undefined,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
  };
}

export function toQuery(filters: JobFilters, page?: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "page" || value === undefined) continue;
    params.set(key, String(value));
  }
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
}
