/**
 * Where to send a post. If it was already delivered to this same site, update
 * that article instead of creating a duplicate. The host check stops an id
 * from one site overwriting an unrelated article on another.
 */
export function wpPostEndpoint(siteUrl: string, platformStatus: unknown): { url: string; createUrl: string; isUpdate: boolean } {
  const createUrl = `${siteUrl.replace(/\/$/, "")}/wp-json/wp/v2/posts`;
  const wp = (platformStatus as { wordpress?: { wordpressId?: number; wordpressUrl?: string } } | null)?.wordpress;
  const host = (u: string) => {
    try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; }
  };
  const sameSite = Boolean(wp?.wordpressId && wp.wordpressUrl && host(wp.wordpressUrl) === host(siteUrl));
  return { url: sameSite ? `${createUrl}/${wp!.wordpressId}` : createUrl, createUrl, isUpdate: sameSite };
}
