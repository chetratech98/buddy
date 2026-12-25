import { createClient } from "https://esm.sh/@supabase/supabase-js@2.116.0";

/** The signed-in user behind a request, or null (the public API key is not a user). */
export async function getCaller(req: Request): Promise<{ id: string } | null> {
  const header = req.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const client = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "");
  const { data, error } = await client.auth.getUser(header.slice("Bearer ".length));
  return error || !data.user ? null : { id: data.user.id };
}

/** True only for the scheduled jobs, which send a secret the API never exposes. */
export async function isCronRequest(req: Request): Promise<boolean> {
  const secret = req.headers.get("x-cron-secret");
  if (!secret) return false;
  const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const { data, error } = await admin.rpc("verify_cron_secret", { p_secret: secret });
  return !error && data === true;
}

export function unauthorized(corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
