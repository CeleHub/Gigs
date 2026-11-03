import Link from "next/link";
import { toQuery } from "@/lib/filters";
import type { JobFilters } from "@/lib/types";

interface PaginationProps {
  page: number;
  totalPages: number;
  filters: JobFilters;
}

const ACTIVE =
  "inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 shadow-2xs transition hover:bg-zinc-50 hover:text-zinc-900 active:scale-95";
const DISABLED =
  "inline-flex items-center gap-1.5 rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-300 pointer-events-none";

export function Pagination({ page, totalPages, filters }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between border-t border-zinc-200/60 pt-4">
      {page > 1 ? (
        <Link href={`/${toQuery(filters, page - 1)}`} className={ACTIVE}>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          Previous
        </Link>
      ) : (
        <span className={DISABLED}>
          <svg className="h-4 w-4 text-zinc-300" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          Previous
        </span>
      )}

      <span className="text-xs font-medium text-zinc-500">
        Page <span className="font-semibold text-zinc-900">{page}</span> of{" "}
        <span className="font-semibold text-zinc-900">{totalPages}</span>
      </span>

      {page < totalPages ? (
        <Link href={`/${toQuery(filters, page + 1)}`} className={ACTIVE}>
          Next
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </Link>
      ) : (
        <span className={DISABLED}>
          Next
          <svg className="h-4 w-4 text-zinc-300" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </span>
      )}
    </nav>
  );
}
