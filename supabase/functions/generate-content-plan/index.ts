import { openaiFetch } from "../_shared/ai-usage.ts";
import { getCaller, unauthorized } from "../_shared/auth.ts";
/**
 * generate-content-plan
 *
 * REAL DATA PIPELINE (no hallucination):
 *   1. For each primary keyword (up to 5), query SerpApi:
 *      - organic_results   → real competitor titles & domains
 *      - related_questions → "People Also Ask" (actual user questions)
 *      - related_searches  → real long-tail keyword ideas
 *      - ads_count         → commercial intent signal
 *      - total_results     → volume proxy
 *   2. Build a rich data context from that live Google data
 *   3. GPT generates a 30-day plan using ONLY real discovered topics
 *   4. QA pass validates structure and ensures no duplicates
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

// ─────────────────────────────────────────────────────────────────────────────
// SerpApi: fetch live Google data for one keyword
// Returns: top competitors, People Also Ask, related searches, intent signals
// ─────────────────────────────────────────────────────────────────────────────
interface SerpKeywordData {
  keyword: string;
  totalResults: number;
  adsCount: number;
  competitors: Array<{ position: number; title: string; domain: string }>;
  peopleAlsoAsk: string[];      // real questions users type into Google
  relatedSearches: string[];    // real related queries from Google
  serpFeatures: string[];       // featured_snippet, video_carousel, etc.
  intent: "informational" | "commercial" | "transactional" | "navigational";
}

async function fetchSerpData(keyword: string, apiKey: string): Promise<SerpKeywordData | null> {
  try {
    const url = new URL("https://serpapi.com/search.json");
    url.searchParams.set("q",       keyword);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("engine",  "google");
    url.searchParams.set("num",     "10");
    url.searchParams.set("gl",      "us");
    url.searchParams.set("hl",      "en");

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(12000) });
    if (!res.ok) {
      console.warn(`[serp] ${keyword}: HTTP ${res.status}`);
      return null;
    }

    const data = await res.json();

    // Competitors: top organic titles
    const competitors = (data.organic_results ?? []).slice(0, 8).map((r: any) => ({
      position: r.position ?? 0,
      title:    (r.title ?? "").slice(0, 120),
      domain:   (() => { try { return new URL(r.link ?? "").hostname.replace(/^www\./, ""); } catch { return ""; } })(),
    }));

    // People Also Ask: real user questions
    const peopleAlsoAsk: string[] = (data.related_questions ?? [])
      .slice(0, 8)
      .map((q: any) => (q.question ?? "").trim())
      .filter(Boolean);

    // Related searches: real long-tail variations
    const relatedSearches: string[] = (data.related_searches ?? [])
      .slice(0, 10)
      .map((s: any) => (s.query ?? "").trim())
      .filter(Boolean);

    // SERP features present
    const serpFeatures: string[] = [];
    if (data.answer_box)          serpFeatures.push("featured_snippet");
    if (data.knowledge_graph)     serpFeatures.push("knowledge_graph");
    if (data.related_questions?.length) serpFeatures.push("people_also_ask");
    if (data.inline_videos?.length)     serpFeatures.push("video_carousel");
    if (data.top_stories?.length)       serpFeatures.push("top_stories");
    if (data.shopping_results?.length)  serpFeatures.push("shopping");

    // Ads count
    const adsCount = (data.ads ?? []).length;

    // Total results (volume proxy)
    const totalResults = parseInt(
      (data.search_information?.total_results ?? "0").toString().replace(/,/g, ""),
      10
    ) || 0;

    // Infer intent
    const kw = keyword.toLowerCase();
    let intent: SerpKeywordData["intent"] = "informational";
    if (/\b(buy|price|cost|cheap|deal|order|purchase|shop)\b/.test(kw)) intent = "transactional";
    else if (/\b(best|top|review|vs|compare|alternative)\b/.test(kw) || adsCount >= 3) intent = "commercial";
    else if (/^how to |^what is |^why |^guide|tutorial|tips/.test(kw)) intent = "informational";

    return { keyword, totalResults, adsCount, competitors, peopleAlsoAsk, relatedSearches, serpFeatures, intent };
  } catch (err) {
    console.warn(`[serp] ${keyword} failed:`, err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the SERP intelligence context string for GPT
// ─────────────────────────────────────────────────────────────────────────────
function buildSerpContext(serpResults: SerpKeywordData[]): string {
  if (!serpResults.length) return "";

  let ctx = "\n\n=== LIVE GOOGLE SERP INTELLIGENCE ===\n";
  ctx += "These are real data points from current Google results. Base the content plan on these real topics, questions, and gaps.\n\n";

  for (const d of serpResults) {
    ctx += `## Keyword: "${d.keyword}"\n`;
    ctx += `- Search Intent: ${d.intent}\n`;
    ctx += `- Commercial Signal: ${d.adsCount} ads → ${d.adsCount >= 4 ? "high buyer intent" : d.adsCount >= 2 ? "moderate commercial" : "informational focus"}\n`;
    ctx += `- Volume Proxy: ${d.totalResults.toLocaleString()} results\n`;

    if (d.serpFeatures.length) {
      ctx += `- SERP Features: ${d.serpFeatures.join(", ")}\n`;
      if (d.serpFeatures.includes("featured_snippet"))
        ctx += `  → OPPORTUNITY: Write a concise definition paragraph + structured list to target the featured snippet\n`;
      if (d.serpFeatures.includes("people_also_ask"))
        ctx += `  → OPPORTUNITY: Include an FAQ section answering the People Also Ask questions below\n`;
      if (d.serpFeatures.includes("video_carousel"))
        ctx += `  → Note: Video carousels are present — consider a "how to" format to compete\n`;
    }

    if (d.competitors.length) {
      ctx += `- Top Competitors (real titles ranking now):\n`;
      d.competitors.slice(0, 5).forEach((c) => {
        ctx += `  ${c.position}. "${c.title}" — ${c.domain}\n`;
      });
    }

    if (d.peopleAlsoAsk.length) {
      ctx += `- People Also Ask (REAL user questions — use these as blog post titles or H2 headings):\n`;
      d.peopleAlsoAsk.forEach((q) => ctx += `  • ${q}\n`);
    }

    if (d.relatedSearches.length) {
      ctx += `- Related Searches (REAL long-tail variations — use as keyword targets):\n`;
      d.relatedSearches.forEach((s) => ctx += `  • ${s}\n`);
    }

    ctx += "\n";
  }

  // Overall content gap note
  const allPAA = serpResults.flatMap((d) => d.peopleAlsoAsk);
  const allRelated = serpResults.flatMap((d) => d.relatedSearches);
  ctx += `## Content Gaps Identified\n`;
  ctx += `${allPAA.length} unanswered user questions found across all keywords.\n`;
  ctx += `${allRelated.length} related search variations to target.\n`;
  ctx += `Create blog posts that directly answer the People Also Ask questions — these are proven content gaps with real search demand.\n`;

  return ctx;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (!(await getCaller(req))) return unauthorized(corsHeaders);

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    // ── Auth (optional — app runs with auth bypassed) ────────────────────────
    // No hard auth block; anyone with the anon key can call this function.
    // DB saves are handled client-side only when a session exists.

    // ── Input validation ─────────────────────────────────────────────────────
    const body = await req.json();
    const niche          = typeof body.niche === "string" ? body.niche.trim().slice(0, 200) : "";
    const keywords: string[] = Array.isArray(body.keywords)
      ? body.keywords.slice(0, 20).map((k: any) => String(k).slice(0, 100)).filter(Boolean)
      : [];
    const longTailKeywords: string[] = Array.isArray(body.longTailKeywords)
      ? body.longTailKeywords.slice(0, 20).map((k: any) => String(k).slice(0, 200)).filter(Boolean)
      : [];
    const days     = typeof body.days === "number" && body.days >= 1 && body.days <= 90 ? Math.floor(body.days) : 30;
    const tone     = typeof body.tone === "string" ? body.tone.trim().slice(0, 50) : "professional";
    const orgGoals = typeof body.orgGoals === "string" ? body.orgGoals.trim().slice(0, 1000) : "";
    const orgVision = typeof body.orgVision === "string" ? body.orgVision.trim().slice(0, 1000) : "";
    const contentIntelligence = body.contentIntelligence || null;

    // Business context from the Analyze Site page — optional, defensively
    // coerced since it comes from client-controlled sessionStorage/DB state.
    const ctx = (body.businessContext && typeof body.businessContext === "object") ? body.businessContext : {};
    const ctxStr = (v: unknown, max = 400) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : "");
    const ctxArr = (v: unknown, max = 8) =>
      Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, max).map((s) => String(s).slice(0, 150)) : [];

    const icp = ctxStr(ctx.icp, 500);
    const mainCta = ctxStr(ctx.mainCta, 100);
    const brandVoice = ctxStr(ctx.brandVoice, 60);
    const businessModel = ctxStr(ctx.businessModel, 60);
    const valueProposition = ctxStr(ctx.valueProposition);
    const topServices = ctxArr(ctx.topServices);
    const trustAssets = ctxArr(ctx.trustAssets);
    const differentiators = ctxArr(ctx.differentiators);
    const competitorKeywordGaps = ctxArr(ctx.competitorKeywordGaps, 10);
    const topicClusters: Array<{ pillar: string; supporting: string[] }> = Array.isArray(ctx.topicClusters)
      ? ctx.topicClusters
          .filter((c: any) => c && typeof c.pillar === "string" && c.pillar.trim())
          .slice(0, 6)
          .map((c: any) => ({ pillar: c.pillar.trim().slice(0, 100), supporting: ctxArr(c.supporting, 5) }))
      : [];
    const idealCustomerProfiles: Array<{ name: string; role?: string; painPoints?: string[]; goals?: string[] }> = Array.isArray(ctx.idealCustomerProfiles)
      ? ctx.idealCustomerProfiles
          .filter((p: any) => p && typeof p.name === "string" && p.name.trim())
          .slice(0, 5)
          .map((p: any) => ({
            name: p.name.trim().slice(0, 80),
            role: ctxStr(p.role, 80),
            painPoints: ctxArr(p.painPoints, 3),
            goals: ctxArr(p.goals, 3),
          }))
      : [];

    // Topics already covered by past-published/drafted posts — the AI must
    // not repeat these, which matters most once a first 30-day cycle has
    // already run and a new one is being generated.
    const existingTopics: string[] = Array.isArray(body.existingTopics)
      ? body.existingTopics.filter((t: unknown) => typeof t === "string" && t.trim()).slice(0, 150).map((t: string) => t.trim().slice(0, 150))
      : [];

    if (!niche) return json({ error: "Niche is required" }, 400);

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    const SERP_API_KEY   = Deno.env.get("SERP_API_KEY");

    if (!OPENAI_API_KEY) return json({ error: "OPENAI_API_KEY is not configured in Supabase secrets" }, 500);

    // ── Step 1: Live SerpApi research ────────────────────────────────────────
    let serpContext = "";
    let serpDataSummary = "";

    if (SERP_API_KEY && keywords.length > 0) {
      console.log(`[content-plan] Fetching live SERP data for ${Math.min(keywords.length, 5)} keywords...`);
      const keywordsToCheck = keywords.slice(0, 5); // respect rate limits

      // Sequential requests (SerpApi free tier rate limit)
      const serpResults: SerpKeywordData[] = [];
      for (const kw of keywordsToCheck) {
        const result = await fetchSerpData(kw, SERP_API_KEY);
        if (result) serpResults.push(result);
        if (keywordsToCheck.indexOf(kw) < keywordsToCheck.length - 1) {
          await new Promise((r) => setTimeout(r, 600)); // 600ms between requests
        }
      }

      console.log(`[content-plan] Got SERP data for ${serpResults.length}/${keywordsToCheck.length} keywords`);
      serpContext = buildSerpContext(serpResults);

      // Build summary for logging
      const totalPAA = serpResults.reduce((n, d) => n + d.peopleAlsoAsk.length, 0);
      const totalRelated = serpResults.reduce((n, d) => n + d.relatedSearches.length, 0);
      serpDataSummary = `${serpResults.length} keywords researched, ${totalPAA} PAA questions, ${totalRelated} related searches`;
      console.log(`[content-plan] SERP summary: ${serpDataSummary}`);
    } else if (body.serpBriefs?.length) {
      // Preferred: use cluster briefs from the serp-layer auto-blog pipeline
      console.log("[content-plan] Using serp-layer auto-blog briefs");

      // Support both the new nested format and the old flat format
      const isNestedFormat = body.serpBriefs[0]?.keyword_cluster !== undefined;

      if (isNestedFormat) {
        // New nested format from the 8-module pipeline
        const briefs: Array<{
          keyword_cluster:        { primary_keyword: string; secondary_keywords: string[]; serp_cluster_id: string };
          serp_summary:           { dominant_intent: string; shared_patterns: string[] };
          content_recommendation: {
            article_type:           string;
            suggested_title_angles: string[];
            recommended_outline:    string[];
            must_cover_topics:      string[];
            faq_questions:          string[];
            content_gaps_to_win:    string[];
          };
          scoring:  { opportunity_score: number; difficulty_proxy: number; business_relevance: number };
          action:   { decision: string; reason: string };
          _meta?:   { notes_for_planner?: string; dominant_page_types?: string[]; common_headings?: string[] };
        }> = body.serpBriefs;

        // Only use actionable clusters (exclude skip)
        const actionable = briefs.filter((b) => b.action.decision !== "skip");

        serpContext = "\n\n=== AUTO BLOG SERP PIPELINE BRIEFS ===\n";
        serpContext += "Live SERP intelligence with pre-built article outlines and content gaps. ";
        serpContext += "Use suggested_title_angles directly as post titles. Use recommended_outline as the article structure.\n\n";

        for (const b of actionable.slice(0, 12)) {
          const kc  = b.keyword_cluster;
          const ss  = b.serp_summary;
          const cr  = b.content_recommendation;
          const sc  = b.scoring;
          const act = b.action;

          serpContext += `## "${kc.primary_keyword}" [${act.decision} | opportunity: ${sc.opportunity_score}]\n`;
          serpContext += `- Intent: ${ss.dominant_intent} | Article type: ${cr.article_type}\n`;
          if (kc.secondary_keywords?.length)
            serpContext += `- Also targets: ${kc.secondary_keywords.slice(0, 4).join(", ")}\n`;
          if (ss.shared_patterns?.length)
            serpContext += `- Competitors use: ${ss.shared_patterns.join(", ")}\n`;
          if (cr.suggested_title_angles?.length)
            serpContext += `- TITLE OPTIONS (use these): ${cr.suggested_title_angles.slice(0, 3).join(" | ")}\n`;
          if (cr.must_cover_topics?.length)
            serpContext += `- Must cover: ${cr.must_cover_topics.slice(0, 4).join("; ")}\n`;
          if (cr.content_gaps_to_win?.length)
            serpContext += `- Content gaps to win: ${cr.content_gaps_to_win.slice(0, 3).join("; ")}\n`;
          if (cr.faq_questions?.length)
            serpContext += `- FAQ questions: ${cr.faq_questions.slice(0, 3).join(" | ")}\n`;
          if (b._meta?.notes_for_planner)
            serpContext += `- Note: ${b._meta.notes_for_planner}\n`;
          serpContext += "\n";
        }

        const allFAQ = actionable.flatMap((b) => b.content_recommendation.faq_questions ?? []);
        const writeNew = actionable.filter((b) => b.action.decision === "write_new_article").length;
        const refresh  = actionable.filter((b) => b.action.decision === "refresh_existing").length;
        serpContext += `## Pipeline Summary\n`;
        serpContext += `${actionable.length} actionable clusters: ${writeNew} new articles + ${refresh} refreshes. `;
        serpContext += `${allFAQ.length} real PAA questions identified.\n`;
        serpContext += `Use the suggested title angles and must_cover_topics to drive each article idea.\n`;

      } else {
        // Old flat format (backward compat)
        const briefs: Array<{
          primary_keyword:     string;
          secondary_keywords?: string[];
          dominant_intent?:    string;
          intent_confidence?:  number;
          dominant_page_types?:  string[];
          common_questions?:   string[];
          common_headings?:    string[];
          content_gaps?:       string[];
          recommended_page_type?: string;
          suggested_title_angles?: string[];
          notes_for_planner?:  string;
          priority_score?:     number;
        }> = body.serpBriefs;

        serpContext = "\n\n=== SERP CLUSTER BRIEFS ===\n";
        for (const b of briefs.slice(0, 10)) {
          serpContext += `## Cluster: "${b.primary_keyword}" (priority: ${b.priority_score ?? "?"})\n`;
          serpContext += `- Intent: ${b.dominant_intent ?? "unknown"}\n`;
          serpContext += `- Recommended page type: ${b.recommended_page_type ?? "guide"}\n`;
          if (b.secondary_keywords?.length)
            serpContext += `- Also targets: ${b.secondary_keywords.slice(0, 5).join(", ")}\n`;
          if (b.common_questions?.length)
            serpContext += `- PAA questions: ${b.common_questions.slice(0, 4).join(" | ")}\n`;
          if (b.content_gaps?.length)
            serpContext += `- Content gaps: ${b.content_gaps.slice(0, 3).join("; ")}\n`;
          if (b.suggested_title_angles?.length)
            serpContext += `- Suggested titles: ${b.suggested_title_angles.slice(0, 3).join(" | ")}\n`;
          serpContext += "\n";
        }
      }

    } else if (body.serpInsights?.keywords?.length) {
      // Fallback: use pre-existing SERP analysis from seo-analysis function
      console.log("[content-plan] Using pre-existing SERP insights (no SERP_API_KEY or no keywords)");
      const si = body.serpInsights;
      serpContext = "\n\n=== SERP COMPETITIVE INTELLIGENCE (from previous analysis) ===\n";
      for (const kw of si.keywords.slice(0, 8)) {
        serpContext += `## Keyword: "${kw.keyword}"\n`;
        serpContext += `- Intent: ${kw.searchIntent || "unknown"}\n`;
        serpContext += `- Difficulty: ${kw.difficulty || "unknown"}\n`;
        if (kw.relatedKeywords?.length) serpContext += `- Related: ${kw.relatedKeywords.slice(0, 6).join(", ")}\n`;
        serpContext += "\n";
      }
    } else {
      console.log("[content-plan] No SERP data available — generating from niche/keywords only");
    }

    // ── Step 2: Build the AI prompt with real data ────────────────────────────
    
    // Build content intelligence context
    let intelligenceContext = "";
    if (contentIntelligence) {
      console.log("[content-plan] Using content intelligence insights");
      intelligenceContext = "\n\n=== CONTENT INTELLIGENCE INSIGHTS ===\n";
      
      if (contentIntelligence.intent) {
        const int = contentIntelligence.intent;
        intelligenceContext += `Search Intent: ${int.primary} (${Math.round((int.confidence || 0) * 100)}% confidence)\n`;
        intelligenceContext += `- Primary: ${int.primary} | Commercial: ${int.commercial}% | Informational: ${int.informational}%\n`;
      }
      
      if (contentIntelligence.benchmarks) {
        const bench = contentIntelligence.benchmarks;
        intelligenceContext += `\nCompetitor Benchmarks:\n`;
        intelligenceContext += `- Target Word Count: ${bench.targetWordCount} words\n`;
        intelligenceContext += `- Average H2 Count: ${bench.avgH2Count} sections\n`;
        intelligenceContext += `- Dominant Content Type: ${bench.dominantContentType}\n`;
      }
      
      if (contentIntelligence.outline?.sections?.length) {
        intelligenceContext += `\nRecommended Content Structure (${contentIntelligence.outline.sections.length} sections):\n`;
        contentIntelligence.outline.sections.slice(0, 8).forEach((sec: any) => {
          intelligenceContext += `  ${sec.priority === 'must-have' ? '🔴' : '🟡'} ${sec.heading} (${sec.estimatedWords} words)\n`;
          if (sec.subtopics?.length) {
            intelligenceContext += `    → Cover: ${sec.subtopics.slice(0, 3).join(", ")}\n`;
          }
        });
      }
      
      if (contentIntelligence.competitorHeadings?.patterns?.length) {
        intelligenceContext += `\nCommon Competitor Headings (use these as inspiration):\n`;
        contentIntelligence.competitorHeadings.patterns.slice(0, 6).forEach((p: any) => {
          intelligenceContext += `  • "${p.heading}" (${Math.round((p.frequency || 0) * 100)}% of top 10)\n`;
        });
      }
      
      if (contentIntelligence.faq?.questions?.length) {
        intelligenceContext += `\nFAQ Questions to Address:\n`;
        contentIntelligence.faq.questions.slice(0, 8).forEach((q: any) => {
          intelligenceContext += `  ❓ ${q.question}\n`;
          if (q.answer) {
            intelligenceContext += `     → ${q.answer.slice(0, 100)}...\n`;
          }
        });
      }
      
      if (contentIntelligence.entities?.required?.length) {
        intelligenceContext += `\nSemantic Entities to Include:\n`;
        intelligenceContext += `  Required: ${contentIntelligence.entities.required.slice(0, 8).join(", ")}\n`;
        if (contentIntelligence.entities.recommended?.length) {
          intelligenceContext += `  Recommended: ${contentIntelligence.entities.recommended.slice(0, 6).join(", ")}\n`;
        }
      }
      
      if (contentIntelligence.contentGaps?.missingTopics?.length) {
        intelligenceContext += `\nContent Gaps (opportunities):\n`;
        contentIntelligence.contentGaps.missingTopics.slice(0, 4).forEach((gap: string) => {
          intelligenceContext += `  💡 ${gap}\n`;
        });
      }
      
      intelligenceContext += "\n";
    }
    
    const orgContext = (orgGoals || orgVision)
      ? `\n\n=== ORGANIZATION CONTEXT ===\n${orgGoals ? `Goals: ${orgGoals}\n` : ""}${orgVision ? `Vision: ${orgVision}\n` : ""}`
      : "";

    // ── Business context (from Analyze Site) ─────────────────────────────────
    const businessFacts: string[] = [];
    if (businessModel) businessFacts.push(`Business model: ${businessModel}`);
    if (valueProposition) businessFacts.push(`Value proposition: ${valueProposition}`);
    if (icp) businessFacts.push(`Primary ideal customer: ${icp}`);
    if (topServices.length) businessFacts.push(`Top services/offers: ${topServices.join("; ")}`);
    if (differentiators.length) businessFacts.push(`Differentiators (weave these in naturally where relevant, don't force them into every post): ${differentiators.join("; ")}`);
    if (trustAssets.length) businessFacts.push(`Trust signals available to cite: ${trustAssets.join("; ")}`);
    if (mainCta) businessFacts.push(`Primary CTA this business wants readers to take: "${mainCta}" — bottom-of-funnel post types (case-study, comparison-style how-to) should naturally build toward this`);
    const businessContext = businessFacts.length
      ? `\n\n=== BUSINESS CONTEXT (from site analysis) ===\n${businessFacts.map(f => `- ${f}`).join("\n")}\nGround the ANGLE and OUTCOME sentences in what makes THIS business specifically worth reading, not generic advice any competitor could publish.`
      : "";

    // ── Ideal customer profiles → persona distribution ───────────────────────
    const personaContext = idealCustomerProfiles.length
      ? `\n\n=== IDEAL CUSTOMER PROFILES (distribute the ${days} posts across these) ===\n${idealCustomerProfiles.map((p, i) =>
          `${i + 1}. ${p.name}${p.role ? ` (${p.role})` : ""}${p.painPoints?.length ? ` — pain points: ${p.painPoints.join(", ")}` : ""}${p.goals?.length ? ` — goals: ${p.goals.join(", ")}` : ""}`
        ).join("\n")}\nEvery item MUST include an "audience_persona" field set to the exact name of one of the ${idealCustomerProfiles.length} personas above. Spread posts roughly evenly across all of them over the ${days} days — don't write the whole plan for just one persona.`
      : `\n\nEvery item MUST include an "audience_persona" field — a short label for who the post is written for (e.g. "Beginners", "Small business owners"), since no formal ICPs were provided.`;

    // ── Topic clusters → pillar/supporting structure ─────────────────────────
    const pillarContext = topicClusters.length
      ? `\n\n=== TOPIC CLUSTERS (use as the subject-matter backbone) ===\n${topicClusters.map(c =>
          `- Pillar: "${c.pillar}"${c.supporting.length ? ` → supporting angles: ${c.supporting.join(", ")}` : ""}`
        ).join("\n")}\nGroup posts under these pillars where the topic fits naturally — this builds topical authority and supports internal linking between pillar and supporting posts. Not every post needs to map to a cluster, but most should.`
      : "";

    // ── Competitor keyword gaps → explicit opportunities ─────────────────────
    const gapsContext = competitorKeywordGaps.length
      ? `\n\n=== COMPETITOR KEYWORD GAPS (proven opportunities — prioritize covering these) ===\n${competitorKeywordGaps.map(g => `- ${g}`).join("\n")}`
      : "";

    // ── Already-covered topics → hard duplicate avoidance ────────────────────
    const existingTopicsContext = existingTopics.length
      ? `\n\n=== ALREADY PUBLISHED/PLANNED — DO NOT REPEAT ===\nThis business has already covered these topics/keywords in past content. Every new title, keyword, and long_tail_keyword in this plan MUST be meaningfully different from all of these — do not rephrase or lightly reword any of them:\n${existingTopics.slice(0, 100).map(t => `- ${t}`).join("\n")}`
      : "";

    const systemPrompt = `You are an expert SEO content strategist.

${intelligenceContext
  ? `You have been given CONTENT INTELLIGENCE INSIGHTS with AI-powered recommendations:
- Use the recommended content structure as the foundation for your plan
- Incorporate FAQ questions as blog post angles or subsections
- Target the semantic entities to ensure topical coverage
- Address the content gaps identified
- Follow the benchmarks for word count and heading structure
- Match the dominant content type from competitors`
  : ""}

${serpContext
  ? `You have been given REAL live Google SERP data below. You MUST:
- Use People Also Ask questions as direct blog post topics (they are proven search demand)
- Use related searches as long_tail_keyword targets
- Create content that fills the gaps competitors haven't covered
- Match the content format to what is ranking (listicles if listicles rank, how-tos if how-tos rank)
- Do NOT invent topics that aren't supported by the research data`
  : `Generate a strategic ${days}-day content plan based on the niche and keywords provided.
Cover a range of content types and keyword variations.`}

Generate a JSON array of exactly ${days} items. Each item MUST have:
- "day": integer (1 to ${days})
- "title": compelling, SEO-optimized post title (ideally 50-60 characters)
- "type": one of "blog" | "listicle" | "how-to" | "case-study" | "opinion"
- "keyword": the primary keyword to target
- "long_tail_keyword": a unique 3-6 word long-tail phrase (different for every item)
- "audience_persona": which specific reader this post is written for (see persona section below)
- "description": FOUR sentences — (1) the specific problem or question this post solves, (2) the unique content angle that beats what is currently ranking, (3) who the target reader is and what stage they are at, (4) what the reader will be able to DO or KNOW after reading

${brandVoice ? `BRAND VOICE: Write every title and description as if produced by a writer with this voice: "${brandVoice}". This takes priority over the generic tone below where they conflict.\n` : ""}
CONTENT PHASE RULES:
- Days 1-7 (FOUNDATION): Definitions, "what is" explainers, beginner concepts. Use titles like "What is...", "Beginner's Guide to...", "X Things Every [audience] Should Know"
- Days 8-14 (HOW-TO): Step-by-step tutorials, implementation guides, workflows. Use titles like "How to...", "Step-by-Step Guide to...", "X Ways to Implement..."
- Days 15-21 (INTERMEDIATE): Comparisons, common mistakes, best tools, trade-offs. Use titles like "X vs Y", "X Mistakes to Avoid", "Best Tools for...", "Ultimate Checklist for..."
- Days 22-27 (ADVANCED): Deep dives, expert strategies, industry analysis. Use titles like "Advanced...", "Expert Guide to...", "X Trends Shaping..."
- Days 28-30 (AUTHORITY): Thought leadership, bold opinions, case studies. Use titles like "Why...", "The Truth About...", "How [Real Business] Achieved..."

OUTPUT RULES:
- Every title must be unique
- Every long_tail_keyword must be unique across the entire plan
- Distribute content types: roughly 30% how-to, 30% listicle, 20% blog, 10% case-study, 10% opinion
- Never repeat or lightly reword anything listed under ALREADY PUBLISHED/PLANNED, if provided
- Return ONLY a valid JSON array — no markdown fences, no explanations`;

    const userPrompt = `Create a ${days}-day content plan for the following niche and keywords. Follow the content phase progression strictly.

NICHE: ${niche}
PRIMARY KEYWORDS: ${keywords.join(", ")}
${longTailKeywords.length ? `SUPPORTING LONG-TAIL KEYWORDS (weave these into descriptions and as long_tail_keyword targets): ${longTailKeywords.slice(0, 15).join(", ")}` : ""}
TONE: ${tone}
${orgContext}${businessContext}${personaContext}${pillarContext}${gapsContext}${existingTopicsContext}

GENERATION INSTRUCTIONS FOR EACH DAY:
- For each day's "title": craft a specific, click-worthy title that targets a real search query. Avoid generic titles — make them concrete and benefit-driven.
- For each day's "long_tail_keyword": pick a 3-6 word phrase that a real user would type into Google, closely tied to that day's topic. Never repeat a phrase used on another day.
- For each day's "description" (FOUR sentences required):
  Sentence 1 — PROBLEM: State the specific question, pain point, or gap this post addresses.
  Sentence 2 — ANGLE: Explain what makes this post's approach different from what competitors are publishing — the unique hook, fresh data, or overlooked perspective.
  Sentence 3 — AUDIENCE: Identify who this post is written for (beginner/intermediate/expert), their goal, and what they already know.
  Sentence 4 — OUTCOME: State exactly what the reader will be able to do, decide, or understand by the end of the post.
- For each day's "type": match the content format to the topic — use "how-to" for tutorials, "listicle" for collections of tips/tools/ideas, "case-study" for real-world examples, "opinion" for controversial or thought-leadership topics, "blog" for narrative or explainer content.
- For each day's "audience_persona": ${idealCustomerProfiles.length ? "pick the single most relevant persona from the IDEAL CUSTOMER PROFILES list above" : "write a short 2-4 word label for the reader this post targets"}.

PHASE PROGRESSION:
Days 1-7: Cover foundational concepts — help beginners understand the basics of ${niche}.
Days 8-14: Move to actionable how-to guides — teach readers how to implement or use key strategies.
Days 15-21: Address intermediate challenges — comparisons, common mistakes, tool roundups, decision guides.
Days 22-27: Publish advanced and expert-level content — deep dives, trend analysis, optimization strategies.
Days 28-30: Establish authority — strong opinion pieces, case studies with real outcomes, industry predictions.
${intelligenceContext}
${serpContext}`;

    // ── Step 3: Generate plan with GPT ────────────────────────────────────────
    const aiRes = await openaiFetch({ functionName: "generate-content-plan", purpose: "content_plan" }, "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.45,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPrompt },
        ],
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) return json({ error: "OpenAI rate limit reached. Please wait a moment and try again." }, 429);
      if (aiRes.status === 402) return json({ error: "OpenAI usage limit reached. Check your billing." }, 402);
      throw new Error(`OpenAI error: ${aiRes.status}`);
    }

    const aiData = await aiRes.json();
    const raw    = aiData.choices?.[0]?.message?.content ?? "[]";
    const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim();

    let plan: any[];
    try {
      plan = JSON.parse(cleaned);
    } catch {
      const m = cleaned.match(/\[[\s\S]*\]/);
      plan = m ? JSON.parse(m[0]) : [];
    }

    if (!Array.isArray(plan) || plan.length === 0) {
      throw new Error("AI returned an empty plan. Please try again.");
    }

    // ── Step 4: QA / structure validation pass ────────────────────────────────
    const validTypes = new Set(["blog", "listicle", "how-to", "case-study", "opinion"]);
    const defaultPersona = idealCustomerProfiles[0]?.name || "General Audience";
    const existingTopicsLower = new Set(existingTopics.map((t) => t.toLowerCase()));

    plan = plan
      .filter((item: any) => typeof item === "object" && item !== null)
      .map((item: any, idx: number) => ({
        day:               typeof item.day === "number" ? item.day : idx + 1,
        title:             String(item.title || `Post ${idx + 1}`).slice(0, 150),
        type:              validTypes.has(item.type) ? item.type : "blog",
        keyword:           String(item.keyword || keywords[0] || niche).slice(0, 100),
        long_tail_keyword: String(item.long_tail_keyword || item.keyword || "").slice(0, 200),
        audience_persona:  String(item.audience_persona || defaultPersona).slice(0, 80),
        description:       String(item.description || "").slice(0, 400),
      }))
      .slice(0, days);

    // Re-number sequentially 1..N — guarantees clean day coverage regardless
    // of what day numbers the model actually returned (gaps/dupes/out-of-order).
    plan = plan.map((item: any, idx: number) => ({ ...item, day: idx + 1 }));

    // Deduplicate titles and long_tail_keywords (case-insensitive), and as a
    // defense-in-depth backstop, catch anything the model repeated from
    // existingTopics despite the prompt instruction not to.
    const seenTitles = new Set<string>();
    const seenLTK = new Set<string>();
    plan = plan.map((item: any) => {
      let title = item.title;
      let ltk = item.long_tail_keyword;

      if (seenTitles.has(title.toLowerCase()) || existingTopicsLower.has(title.toLowerCase())) {
        title = `${title} — Day ${item.day}`;
      }
      seenTitles.add(title.toLowerCase());

      if (seenLTK.has(ltk.toLowerCase()) || existingTopicsLower.has(ltk.toLowerCase())) {
        ltk = `${ltk} (day ${item.day})`;
      }
      seenLTK.add(ltk.toLowerCase());

      return { ...item, title, long_tail_keyword: ltk };
    });

    const shortfall = days - plan.length;
    console.log(`[content-plan] ✅ Generated ${plan.length}/${days} items. ${serpDataSummary ? `SERP: ${serpDataSummary}` : "No SERP data used."} ${contentIntelligence ? "With content intelligence." : ""} ${businessFacts.length ? `Business context: ${businessFacts.length} facts.` : ""} ${idealCustomerProfiles.length ? `${idealCustomerProfiles.length} personas.` : ""} ${existingTopics.length ? `Avoiding ${existingTopics.length} existing topics.` : ""}`);

    return json({
      plan,
      meta: {
        serpResearched: !!SERP_API_KEY && keywords.length > 0,
        contentIntelligenceUsed: !!contentIntelligence,
        businessContextUsed: businessFacts.length > 0,
        personaCount: idealCustomerProfiles.length,
        existingTopicsAvoided: existingTopics.length,
        itemCount:      plan.length,
        requestedDays:  days,
        shortfall:      shortfall > 0 ? shortfall : 0,
        dataSource:     contentIntelligence
          ? "content_intelligence + openai"
          : body.serpBriefs?.length
            ? "serp_briefs + openai"
            : SERP_API_KEY
              ? "live_serp + openai"
              : "openai_only",
        serpSummary:    serpDataSummary || null,
      },
    });

  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[content-plan] Error:", msg);
    return json({ error: msg || "Failed to generate content plan" }, 500);
  }
});
