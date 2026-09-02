import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

/**
 * Public endpoint so anonymous visitors can rate a Geekie AI answer too.
 * Writes go through the service role, so every field is validated and clamped
 * here and the caller is rate limited before anything is persisted.
 */

const RATE_LIMIT = 12;
const RATE_WINDOW = 60;

function getClientIp(request: Request): string {
  const h = request.headers;
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

const clamp = (v: unknown, max: number): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export const Route = createFileRoute("/api/public/chat-feedback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as Record<string, unknown>;

          const rating = Number(body["rating"]);
          if (rating !== 1 && rating !== -1) {
            return Response.json({ error: "Invalid rating." }, { status: 400 });
          }

          const SUPABASE_URL = process.env["SUPABASE_URL"];
          const SERVICE_KEY = process.env["SUPABASE_SERVICE_ROLE_KEY"];
          const PUB_KEY = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (!SUPABASE_URL || !SERVICE_KEY) {
            return Response.json({ error: "Feedback is not configured." }, { status: 500 });
          }

          const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
            auth: { persistSession: false, autoRefreshToken: false },
          });

          let userId: string | null = null;
          const authHeader = request.headers.get("authorization") ?? "";
          const token = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
          if (token && PUB_KEY) {
            try {
              const authed = createClient(SUPABASE_URL, PUB_KEY, {
                auth: { persistSession: false, autoRefreshToken: false },
              });
              const { data } = await authed.auth.getUser(token);
              userId = data.user?.id ?? null;
            } catch {
              /* anonymous */
            }
          }

          const rateKey = userId ? `feedback:user:${userId}` : `feedback:ip:${getClientIp(request)}`;
          const { data: allowed } = await admin.rpc("check_and_increment_rate_limit", {
            _key: rateKey,
            _limit: RATE_LIMIT,
            _window_seconds: RATE_WINDOW,
          });
          if (allowed === false) {
            return Response.json({ error: "Too much feedback too quickly. Please wait a moment." }, { status: 429 });
          }

          const rawTopics = Array.isArray(body["knowledge_topics"]) ? body["knowledge_topics"] : [];
          const knowledgeTopics = rawTopics
            .filter((t): t is string => typeof t === "string")
            .map((t) => t.slice(0, 160))
            .slice(0, 10);

          const { error } = await admin.from("chat_feedback").insert({
            message_id: isUuid(body["message_id"]) ? body["message_id"] : null,
            conversation_id: isUuid(body["conversation_id"]) ? body["conversation_id"] : null,
            user_id: userId,
            rating,
            correction: clamp(body["correction"], 2000),
            question: clamp(body["question"], 2000),
            answer: clamp(body["answer"], 6000),
            knowledge_topics: knowledgeTopics,
            status: "new",
          });

          if (error) {
            console.error("[/api/public/chat-feedback]", error);
            return Response.json({ error: "Could not save your feedback." }, { status: 500 });
          }

          return Response.json({ ok: true });
        } catch (err) {
          console.error("[/api/public/chat-feedback]", err);
          return Response.json({ error: "Unexpected error." }, { status: 500 });
        }
      },
    },
  },
});
