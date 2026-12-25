/**
 * The next topic to write from a content plan: the lowest day not written yet.
 * Null when the plan is finished. Mirrors daily-blog-generator.
 */
export function nextTopic<T extends { day: number | string }>(plan: {
  items: unknown;
  written_days?: number[] | null;
  retired_at?: string | null;
}): T | null {
  if (plan.retired_at || !Array.isArray(plan.items)) return null;
  const written = new Set(plan.written_days ?? []);
  const unwritten = (plan.items as T[]).filter((item) => !written.has(Number(item.day)));
  unwritten.sort((a, b) => Number(a.day) - Number(b.day));
  return unwritten[0] ?? null;
}
