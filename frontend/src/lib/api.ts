import "server-only";
import { toQuery } from "./filters";
import {
  PAGE_SIZE,
  type Facets,
  type JobFilters,
  type JobsPage,
  type SyncStatus,
} from "./types";

function apiUrl(): string {
  const value = process.env.API_URL;
  if (!value) throw new Error("API_URL is not set");
  return value.replace(/\/+$/, "");
}

function adminKey(): string {
  const value = process.env.API_ADMIN_KEY;
  if (!value) throw new Error("API_ADMIN_KEY is not set");
  return value;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl()}${path}`, { cache: "no-store", ...init });
  if (!response.ok) {
    throw new Error(`API request to ${path} failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export function fetchJobs(filters: JobFilters): Promise<JobsPage> {
  const params = new URLSearchParams(toQuery(filters, filters.page).slice(1));
  params.set("limit", String(PAGE_SIZE));
  return request<JobsPage>(`/api/jobs?${params.toString()}`);
}

export async function fetchFacets(): Promise<Facets> {
  const body = await request<{ data: Facets }>("/api/facets");
  return body.data;
}

export async function fetchSyncStatus(): Promise<SyncStatus | null> {
  try {
    const body = await request<{ data: SyncStatus }>("/api/sync", {
      headers: { "x-api-key": adminKey() },
    });
    return body.data;
  } catch {
    return null;
  }
}

export async function triggerSync(): Promise<void> {
  const response = await fetch(`${apiUrl()}/api/sync`, {
    method: "POST",
    headers: { "x-api-key": adminKey() },
    cache: "no-store",
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(`Sync request failed with status ${response.status}`);
  }
}
