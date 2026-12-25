export interface PlatformFlags {
  wordpress: boolean;
  medium: boolean;
}

/**
 * Which platforms a one-click "Publish" should send to: everything connected,
 * minus anything this post was already delivered to (publishing again would
 * create a duplicate article there).
 */
export function pendingPlatforms(connected: PlatformFlags, platformStatus: unknown): PlatformFlags {
  const status = (platformStatus ?? {}) as { wordpress?: { published?: boolean }; medium?: { published?: boolean } };
  return {
    wordpress: connected.wordpress && !status.wordpress?.published,
    medium: connected.medium && !status.medium?.published,
  };
}
