import Link from "next/link";
import { toQuery } from "@/lib/filters";
import type { JobFilters } from "@/lib/types";

interface PaginationProps {
  page: number;
  totalPages: number;
  filters: JobFilters;
}

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function getPageItems(current: number, total: number, max: number): PageItem[] {
  if (total <= max) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const middleCount = max - 2;
  const halfBefore = Math.floor((middleCount - 1) / 2);
  let start = current - halfBefore;
  let end = start + middleCount - 1;

  if (start < 2) {
    start = 2;
    end = start + middleCount - 1;
  } else if (end > total - 1) {
    end = total - 1;
    start = end - middleCount + 1;
  }

  const items: PageItem[] = [1];

  if (start > 2) {
    items.push("ellipsis-left");
  }

  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  if (end < total - 1) {
    items.push("ellipsis-right");
  }

  items.push(total);

  return items;
}

export function Pagination({ page, totalPages, filters }: PaginationProps) {
  if (totalPages <= 1) return null;

  const mobileItems = getPageItems(page, totalPages, 5);
  const desktopItems = getPageItems(page, totalPages, 10);

  const prevHref = page > 1 ? `/${toQuery(filters, page - 1)}` : null;
  const nextHref = page < totalPages ? `/${toQuery(filters, page + 1)}` : null;

  const btnActive =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-xl bg-zinc-900 px-3 text-xs font-bold text-white shadow-xs";
  const btnInactive =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 active:scale-95";
  const navBtn =
    "inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 active:scale-95 disabled:pointer-events-none disabled:border-zinc-100 disabled:bg-zinc-50 disabled:text-zinc-300";

  const renderPageList = (items: PageItem[]) => (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {items.map((item, idx) => {
        if (typeof item === "string") {
          return (
            <span
              key={`${item}-${idx}`}
              className="flex h-9 w-6 items-center justify-center text-xs font-bold text-zinc-400 select-none"
            >
              •••
            </span>
          );
        }

        const isCurrent = item === page;
        if (isCurrent) {
          return (
            <span
              key={item}
              aria-current="page"
              className={btnActive}
            >
              {item}
            </span>
          );
        }

        return (
          <Link
            key={item}
            href={`/${toQuery(filters, item)}`}
            aria-label={`Go to page ${item}`}
            className={btnInactive}
          >
            {item}
          </Link>
        );
      })}
    </div>
  );

  return (
    <nav
      aria-label="Pagination Navigation"
      className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-zinc-200/70 pt-5 sm:flex-row"
    >
      {/* Previous Action */}
      <div className="flex w-full justify-between sm:w-auto sm:justify-start">
        {prevHref ? (
          <Link
            href={prevHref}
            className={navBtn}
            aria-label="Previous Page"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            <span>Previous</span>
          </Link>
        ) : (
          <button
            disabled
            className={navBtn}
            aria-label="Previous Page Disabled"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            <span>Previous</span>
          </button>
        )}

        {/* Mobile page numbers rendered inline between buttons on small viewports */}
        <div className="flex sm:hidden">
          {renderPageList(mobileItems)}
        </div>

        {/* Next button on mobile */}
        <div className="sm:hidden">
          {nextHref ? (
            <Link
              href={nextHref}
              className={navBtn}
              aria-label="Next Page"
            >
              <span>Next</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </Link>
          ) : (
            <button
              disabled
              className={navBtn}
              aria-label="Next Page Disabled"
            >
              <span>Next</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Page Numbers (up to 10 choosable with active centered) */}
      <div className="hidden sm:flex sm:items-center">
        {renderPageList(desktopItems)}
      </div>

      {/* Next Action for Desktop */}
      <div className="hidden sm:block">
        {nextHref ? (
          <Link
            href={nextHref}
            className={navBtn}
            aria-label="Next Page"
          >
            <span>Next</span>
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </Link>
        ) : (
          <button
            disabled
            className={navBtn}
            aria-label="Next Page Disabled"
          >
            <span>Next</span>
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        )}
      </div>
    </nav>
  );
}
