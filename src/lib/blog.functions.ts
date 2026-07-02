import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const DraftInput = z.object({
  topic: z.string().min(4).max(300),
  category: z.string().min(2).max(80).default("AI & Innovation"),
  audience: z.string().max(200).optional(),
});

export type BlogDraft = {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  hero_image_url: string | null;
  content: string;
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const generateBlogDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => DraftInput.parse(input))
  .handler(async ({ data, context }) => {
    // Admin-only
    const { data: role } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!role) throw new Error("Forbidden: admin only");

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("Missing LOVABLE_API_KEY");

    const system = `You are the AI research writer for Geekie I-Solutions Limited, a global technology innovation company (AI, EdTech, software, data, cybersecurity). Write insightful, well-researched blog articles for a professional African tech audience. Use clean Markdown. Include H2/H3 headings, short paragraphs, at least one bulleted list, a "Key Takeaways" section at the end, and a closing "About Geekie I-Solutions" line. Do not fabricate statistics — speak in qualitative terms if unsure.`;

    const prompt = `Write a full article draft.

Topic: ${data.topic}
Category: ${data.category}
${data.audience ? `Target audience: ${data.audience}` : ""}

Return STRICT JSON with this exact schema (no code fences, no prose outside JSON):
{
  "title": "SEO-optimised title, max 70 chars",
  "excerpt": "1-2 sentence summary, max 160 chars",
  "tags": ["3-6 lowercase keyword tags"],
  "content": "Full Markdown article, 700-1100 words"
}`;

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "geekie-blog-draft",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      if (upstream.status === 429) throw new Error("AI rate limit reached. Please try again shortly.");
      if (upstream.status === 402) throw new Error("AI credits exhausted. Please top up in Lovable.");
      throw new Error(`AI error: ${text.slice(0, 200)}`);
    }

    const json = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = json.choices?.[0]?.message?.content ?? "{}";

    let parsed: {
      title?: string;
      excerpt?: string;
      tags?: string[];
      content?: string;
    };
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Try to strip fences if any slipped through
      const cleaned = raw.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleaned);
    }

    const title = (parsed.title ?? data.topic).trim().slice(0, 120);
    const draft: BlogDraft = {
      title,
      slug: slugify(title) || `post-${Date.now()}`,
      excerpt: (parsed.excerpt ?? "").trim().slice(0, 200),
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 8).map(String) : [],
      hero_image_url: null,
      content: (parsed.content ?? "").trim(),
    };
    return draft;
  });
