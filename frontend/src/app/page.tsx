import Link from "next/link";
import { Filters } from "@/components/filters";
import { JobCard } from "@/components/job-card";
import { Pagination } from "@/components/pagination";
import { RefreshButton } from "@/components/refresh-button";
import { fetchFacets, fetchJobs, fetchSyncStatus } from "@/lib/api";
import { parseFilters } from "@/lib/filters";
import { formatRelative } from "@/lib/format";
import type { SyncStatus } from "@/lib/types";
import { refreshJobs } from "./actions";

interface HomeProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

function syncLabel(status: SyncStatus | null): string {
  if (!status) return "Sync status unavailable";
  if (status.running) return "Syncing latest jobs...";
  if (status.lastReport) {
    return `Updated ${formatRelative(status.lastReport.finishedAt) ?? "recently"}`;
  }
  return "Ready to sync";
}

export default async function Home({ searchParams }: HomeProps) {
  const filters = parseFilters(await searchParams);

  const [jobs, facets, status] = await Promise.all([
    fetchJobs(filters).catch(() => null),
    fetchFacets().catch(() => null),
    fetchSyncStatus(),
  ]);

  return (
    <div className="min-h-screen bg-zinc-50/60">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-zinc-950 sm:text-lg">
                  Developer Jobs
                </span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 ring-1 ring-zinc-200/60">
                  {facets ? `${facets.total} available` : "Live"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span
                  className={`h-2 w-2 rounded-full ${
                    status?.running
                      ? "animate-pulse bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                />
                <span>{syncLabel(status)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <form action={refreshJobs}>
              <RefreshButton />
            </form>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Role Metrics Bar */}
        {facets && facets.roles.length > 0 ? (
          <div className="mb-6 grid grid-cols-3 gap-3">
            {facets.roles.map((r) => {
              const labelMap: Record<string, string> = {
                fullstack: "Full Stack",
                frontend: "Frontend",
                backend: "Backend",
              };
              const colorMap: Record<string, string> = {
                fullstack: "from-indigo-500/10 to-indigo-500/5 text-indigo-900 border-indigo-100",
                frontend: "from-teal-500/10 to-teal-500/5 text-teal-900 border-teal-100",
                backend: "from-sky-500/10 to-sky-500/5 text-sky-900 border-sky-100",
              };
              return (
                <Link
                  key={r.name}
                  href={`/?role=${r.name}`}
                  className={`rounded-2xl border bg-gradient-to-br p-3.5 shadow-2xs transition hover:scale-[1.01] hover:shadow-xs ${
                    colorMap[r.name] ?? "border-zinc-200 bg-white text-zinc-800"
                  }`}
                >
                  <p className="text-xs font-medium opacity-70">
                    {labelMap[r.name] ?? r.name}
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-tight">
                    {r.count}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : null}

        {/* Filters */}
        <Filters filters={filters} facets={facets} />

        {/* Job Listings / States */}
        {jobs === null ? (
          <div className="mt-8 rounded-2xl border border-red-200/80 bg-red-50/70 p-8 text-center text-red-900">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                />
              </svg>
            </div>
            <h2 className="text-base font-semibold">Backend API Unreachable</h2>
            <p className="mt-1 text-sm text-red-700">
              Check that your backend service is running on port 3001 and that API_URL is configured.
            </p>
          </div>
        ) : jobs.data.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-base font-semibold text-zinc-900">
              No matching jobs found
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Try adjusting your search criteria or resetting filters to see all open positions.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800"
            >
              Reset all filters
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {jobs.total} {jobs.total === 1 ? "position" : "positions"} found
              </p>
            </div>

            <div className="mt-3.5 space-y-3.5">
              {jobs.data.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            <Pagination
              page={jobs.page}
              totalPages={jobs.totalPages}
              filters={filters}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-zinc-200/80 bg-white py-8 text-center text-xs text-zinc-500">
        <p>
          Developer Jobs Dashboard • Direct ATS Apply Links • Aggregated from RemoteOK, Remotive, Arbeitnow & WeWorkRemotely
        </p>
      </footer>
    </div>
  );
}
