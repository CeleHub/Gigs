import Link from "next/link";
import { ROLES, ROLE_LABELS, type Facets, type JobFilters } from "@/lib/types";

const CONTROL =
  "w-full rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2.5 text-sm text-zinc-800 transition focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 placeholder:text-zinc-400";

const DAY_OPTIONS = [1, 3, 7, 14, 30];

interface FiltersProps {
  filters: JobFilters;
  facets: Facets | null;
}

export function Filters({ filters, facets }: FiltersProps) {
  const sources = facets?.sources ?? [];

  return (
    <div className="space-y-3">
      {/* Quick Role & Remote Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/"
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            !filters.role && !filters.remote
              ? "bg-zinc-900 text-white shadow-2xs"
              : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
          }`}
        >
          All Jobs
        </Link>
        {ROLES.map((role) => {
          const isActive = filters.role === role;
          const roleQuery = new URLSearchParams();
          if (filters.q) roleQuery.set("q", filters.q);
          if (filters.source) roleQuery.set("source", filters.source);
          if (filters.location) roleQuery.set("location", filters.location);
          if (filters.remote) roleQuery.set("remote", filters.remote);
          if (filters.days) roleQuery.set("days", String(filters.days));
          if (!isActive) roleQuery.set("role", role);

          const href = `/${roleQuery.toString() ? `?${roleQuery.toString()}` : ""}`;

          return (
            <Link
              key={role}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "bg-zinc-900 text-white shadow-2xs"
                  : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
              }`}
            >
              {ROLE_LABELS[role]}
            </Link>
          );
        })}
        <Link
          href={
            filters.remote === "true"
              ? "/"
              : "/?remote=true"
          }
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            filters.remote === "true"
              ? "bg-emerald-600 text-white shadow-2xs"
              : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              filters.remote === "true" ? "bg-white" : "bg-emerald-500"
            }`}
          />
          Remote Only
        </Link>
      </div>

      {/* Main Filter Form */}
      <form
        action="/"
        method="get"
        className="grid gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4.5 shadow-xs sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="relative">
          <input
            name="q"
            type="search"
            defaultValue={filters.q ?? ""}
            placeholder="Search title, company, skills..."
            className={`${CONTROL} pl-9`}
          />
          <svg
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
        </div>

        <select name="role" defaultValue={filters.role ?? ""} className={CONTROL}>
          <option value="">All Roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>

        <select name="source" defaultValue={filters.source ?? ""} className={CONTROL}>
          <option value="">All Sources</option>
          {sources.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name} ({entry.count})
            </option>
          ))}
        </select>

        <div className="relative">
          <input
            name="location"
            type="text"
            defaultValue={filters.location ?? ""}
            placeholder="Filter location (e.g. US, Berlin)..."
            className={`${CONTROL} pl-9`}
          />
          <svg
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
            />
          </svg>
        </div>

        <select name="remote" defaultValue={filters.remote ?? ""} className={CONTROL}>
          <option value="">Remote & On-site</option>
          <option value="true">Remote Only</option>
          <option value="false">On-site / Hybrid Only</option>
        </select>

        <select
          name="days"
          defaultValue={filters.days ? String(filters.days) : ""}
          className={CONTROL}
        >
          <option value="">Any time posted</option>
          {DAY_OPTIONS.map((days) => (
            <option key={days} value={days}>
              Last {days === 1 ? "24 hours" : `${days} days`}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 pt-1 sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800 active:scale-95"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
              />
            </svg>
            Apply filters
          </button>
          <Link
            href="/"
            className="rounded-xl border border-zinc-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-900 active:scale-95"
          >
            Reset
          </Link>
        </div>
      </form>
    </div>
  );
}
