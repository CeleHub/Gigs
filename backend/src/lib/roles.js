const ROLE_WORD = /\b(developer|engineer|programmer)\b/i;
const EXCLUDED = /\b(manager|director|head of|recruiter|vp)\b/i;

const RULES = [
  ["fullstack", /\bfull[\s-]?stack\b/i],
  ["frontend", /\bfront[\s-]?end\b/i],
  ["backend", /\bback[\s-]?end\b/i],
];

export function classifyRole(title) {
  const text = String(title ?? "");
  if (!ROLE_WORD.test(text) || EXCLUDED.test(text)) return null;
  for (const [category, pattern] of RULES) {
    if (pattern.test(text)) return category;
  }
  return null;
}
