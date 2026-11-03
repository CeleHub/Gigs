import { convert } from "html-to-text";
import { decode } from "he";

const HEADINGS = ["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
  selector,
  options: { uppercase: false },
}));

const CONVERT_OPTIONS = {
  wordwrap: false,
  selectors: [
    { selector: "a", options: { ignoreHref: true } },
    { selector: "img", format: "skip" },
    ...HEADINGS,
  ],
};

export function clean(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).replace(/\s+/g, " ").trim();
  return text === "" ? null : text;
}

export function cleanBlock(value) {
  if (value === null || value === undefined) return null;
  const text = String(value)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text === "" ? null : text;
}

export function htmlToText(html) {
  if (!html) return null;
  return cleanBlock(convert(String(html), CONVERT_OPTIONS));
}

export function decodeEntities(value) {
  return decode(String(value ?? ""));
}

export function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 3).trimEnd()}...` : text;
}
