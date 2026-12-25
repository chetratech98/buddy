/** Bookkeeping for blog_posts.platform_status when delivery succeeds or fails. */
export type Platform = "wordpress" | "medium";
export interface PlatformState {
  published?: boolean;
  lastError?: string;
  failedAt?: string;
  attempts?: number;
  [key: string]: unknown;
}
export type DeliveryStatus = Partial<Record<Platform, PlatformState>>;

export const MAX_ATTEMPTS = 3;
export const RETRY_MINUTES = 15;

export function recordFailure(status: DeliveryStatus, platform: Platform, message: string): DeliveryStatus {
  const previous = status[platform] ?? {};
  // A post rescheduled after we gave up starts counting again.
  const attempts = (previous.attempts ?? 0) >= MAX_ATTEMPTS ? 1 : (previous.attempts ?? 0) + 1;
  return {
    ...status,
    [platform]: { ...previous, lastError: message.slice(0, 300), failedAt: new Date().toISOString(), attempts },
  };
}

/** On a retry, platforms that already went through are left alone. */
export function shouldDeliver(status: DeliveryStatus | null | undefined, platform: Platform): boolean {
  const state = status?.[platform];
  if (platform === "medium" && state?.published) return false; // no update API
  const retrying = Object.values(status ?? {}).some((s) => s?.lastError && (s.attempts ?? 0) < MAX_ATTEMPTS);
  return !retrying || !state?.published || Boolean(state.lastError);
}

export function isLive(status: DeliveryStatus): boolean {
  return Object.values(status).some((s) => s?.published);
}

/** What a scheduled post should become once this run's deliveries are done. */
export function afterScheduledRun(status: DeliveryStatus, failed: Platform[]): "published" | "retry" | "gave_up" {
  if (failed.length === 0) return "published";
  if (failed.some((p) => (status[p]?.attempts ?? 0) < MAX_ATTEMPTS)) return "retry";
  return isLive(status) ? "published" : "gave_up";
}
