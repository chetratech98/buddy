import { marked } from "https://esm.sh/marked@12.0.2";

/** Posts are stored as Markdown; WordPress expects HTML. */
export function markdownToHtml(md: string): string {
  return marked.parse(md, { async: false, gfm: true }) as string;
}
