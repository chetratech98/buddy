export interface PlatformFlags {
  wordpress: boolean;
  medium: boolean;
}

/**
 * Which platforms a one-click "Publish" should send to. WordPress always:
 * an earlier delivery is updated in place. Medium only once — it has no
 * update API, so sending again would create a duplicate article.
 */
export function pendingPlatforms(connected: PlatformFlags, platformStatus: unknown): PlatformFlags {
  const status = (platformStatus ?? {}) as { medium?: { published?: boolean } };
  return {
    wordpress: connected.wordpress,
    medium: connected.medium && !status.medium?.published,
  };
}
