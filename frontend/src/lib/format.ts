import type { Job } from "./types";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

export function formatRelative(iso: string | null): string | null {
  if (!iso) return null;
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;

  const seconds = Math.round((time - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}

export function formatSalary(job: Job): string | null {
  const { salaryMin, salaryMax, salaryCurrency, salaryText } = job;
  if (salaryMin === null && salaryMax === null) return salaryText;

  const formatter = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const range = [salaryMin, salaryMax]
    .filter((value): value is number => value !== null)
    .map((value) => formatter.format(value));
  const unique = [...new Set(range)].join(" - ");
  return salaryCurrency ? `${salaryCurrency} ${unique}` : unique;
}
