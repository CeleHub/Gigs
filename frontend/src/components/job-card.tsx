import type { ReactNode } from "react";
import { formatRelative, formatSalary } from "@/lib/format";
import { ROLE_LABELS, type Job, type RoleCategory } from "@/lib/types";
import { CopyButton } from "./copy-button";

const ROLE_STYLES: Record<RoleCategory, string> = {
  fullstack: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  frontend: "bg-teal-50 text-teal-700 ring-teal-200/70",
  backend: "bg-sky-50 text-sky-700 ring-sky-200/70",
};

function RoleBadge({ role }: { role: RoleCategory }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${ROLE_STYLES[role]}`}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

function Badge({
  children,
  className = "bg-zinc-100 text-zinc-700 ring-zinc-200",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${className}`}
    >
      {children}
    </span>
  );
}

export function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job);
  const posted = formatRelative(job.postedAt ?? job.firstSeenAt);
  const showSourceLink = job.sourceUrl !== null && job.sourceUrl !== job.applyUrl;

  return (
    <article className="group rounded-2xl border border-zinc-200/80 bg-white p-5.5 shadow-2xs transition-all duration-200 hover:border-zinc-300 hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <RoleBadge role={job.roleCategory} />
            {job.remote ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Remote
              </span>
            ) : null}
            {job.jobType ? <Badge>{job.jobType}</Badge> : null}
            <span className="rounded-full bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-500 ring-1 ring-zinc-200/60">
              via {job.source}
            </span>
          </div>

          <h2 className="mt-2.5 text-lg font-bold tracking-tight text-zinc-900 group-hover:text-zinc-950">
            {job.title}
          </h2>

          <div className="mt-1.5 flex flex-wrap items-center gap-y-1 gap-x-3 text-sm text-zinc-600">
            <span className="font-semibold text-zinc-900">{job.company}</span>
            {job.location ? (
              <>
                <span className="text-zinc-300">•</span>
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <svg
                    className="h-3.5 w-3.5 shrink-0 text-zinc-400"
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
                  {job.location}
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            {posted ? (
              <span className="inline-flex items-center gap-1">
                <svg
                  className="h-3.5 w-3.5 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                posted {posted}
              </span>
            ) : null}

            {salary ? (
              <>
                <span className="text-zinc-300">•</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md ring-1 ring-emerald-200/60">
                  <svg
                    className="h-3.5 w-3.5 text-emerald-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                  {salary}
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-end">
          <div className="flex items-center gap-2">
            <CopyButton text={job.applyUrl} />
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-center text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800 active:scale-95"
            >
              <span>Apply</span>
              <svg
                className="h-3.5 w-3.5 text-zinc-300"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
          </div>

          {showSourceLink ? (
            <a
              href={job.sourceUrl ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-400 underline-offset-2 hover:text-zinc-700 hover:underline"
            >
              View original listing
            </a>
          ) : null}
        </div>
      </div>

      {job.tags.length > 0 ? (
        <ul className="mt-3.5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3">
          {job.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-200/70"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}

      {job.description ? (
        <details className="mt-4 border-t border-zinc-100 pt-3 text-sm">
          <summary className="cursor-pointer font-medium text-zinc-700 hover:text-zinc-900 focus:outline-none">
            Show description
          </summary>
          <div className="mt-3 max-h-96 overflow-y-auto rounded-xl bg-zinc-50/70 p-4 text-xs leading-relaxed text-zinc-700 whitespace-pre-line ring-1 ring-zinc-200/60">
            {job.description}
          </div>
        </details>
      ) : null}
    </article>
  );
}
