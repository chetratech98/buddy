/** How many of the user's publishing weekdays have passed since `start`. */
export function countEligibleDaysBetween(start: Date, end: Date, publishDays: number[]): number {
  const days = publishDays.length > 0 ? publishDays : [0, 1, 2, 3, 4, 5, 6];
  const cur = new Date(start);
  cur.setHours(0, 0, 0, 0);
  const endDay = new Date(end);
  endDay.setHours(0, 0, 0, 0);
  let count = 0;
  while (cur < endDay) {
    cur.setDate(cur.getDate() + 1);
    if (days.includes(cur.getDay())) count++;
  }
  return count;
}

/**
 * Where a content plan stands. Mirrors daily-blog-generator: a plan runs once,
 * one topic per publishing day, and is finished after its last day.
 */
export function planProgress(createdAt: string, planDays: number | null | undefined, publishDays: number[], now = new Date()) {
  const length = planDays && planDays > 0 ? planDays : 30;
  const elapsed = countEligibleDaysBetween(new Date(createdAt), now, publishDays);
  return { finished: elapsed >= length, day: elapsed >= length ? null : elapsed + 1 };
}
