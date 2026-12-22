export function toSlug(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function ensureUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const clean = toSlug(base) || "store";
  if (!(await exists(clean))) return clean;

  for (let i = 2; i <= 999; i++) {
    const candidate = `${clean}-${i}`;
    if (!(await exists(candidate))) return candidate;
  }
  return `${clean}-${Date.now().toString(36)}`;
}