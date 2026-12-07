import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const bodySchema = z.object({
  message_id: z.string().uuid(),
  conversation_id: z.string().uuid(),
  rating: z.union([z.literal(1), z.literal(-1)]),
  correction: z.string().trim().max(2000).nullable().optional(),
  question: z.string().trim().max(2000).nullable().optional(),
  answer: z.string().trim().max(6000).nullable().optional(),
  knowledge_topics: z.array(z.string().trim().min(1).max(160)).max(10).default([]),
});

export const Route = createFileRoute("/api/public/chat-feedback")({
  server: { handlers: { POST: async ({ request }) => {
    try {
      const parsed = bodySchema.safeParse(await request.json());
      if (!parsed.success) return Response.json({ error: "Invalid feedback." }, { status: 400 });
      const supabaseUrl = process.env["SUPABASE_URL"];
      const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
      const publicKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
      const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
      if (!supabaseUrl || !serviceKey || !publicKey) return Response.json({ error: "Feedback is unavailable." }, { status: 503 });
      if (!token) return Response.json({ error: "Sign in to rate a saved answer." }, { status: 401 });
      const authClient = createClient(supabaseUrl, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: auth, error: authError } = await authClient.auth.getUser(token);
      if (authError || !auth.user) return Response.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
      const userId = auth.user.id;
      const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: allowed, error: rateError } = await admin.rpc("check_and_increment_rate_limit", { _key: `feedback:user:${userId}`, _limit: 12, _window_seconds: 60 });
      if (rateError) return Response.json({ error: "Feedback is temporarily unavailable." }, { status: 503 });
      if (allowed === false) return Response.json({ error: "Too much feedback too quickly. Please wait a moment." }, { status: 429 });
      const { data: message, error: ownershipError } = await admin.from("chat_messages").select("id").eq("id", parsed.data.message_id).eq("conversation_id", parsed.data.conversation_id).eq("user_id", userId).eq("role", "assistant").maybeSingle();
      if (ownershipError) return Response.json({ error: "Could not verify this answer." }, { status: 500 });
      if (!message) return Response.json({ error: "You can only rate answers in your own conversations." }, { status: 403 });
      const { error } = await admin.from("chat_feedback").insert({
        message_id: parsed.data.message_id,
        conversation_id: parsed.data.conversation_id,
        user_id: userId,
        rating: parsed.data.rating,
        correction: parsed.data.correction || null,
        question: parsed.data.question || null,
        answer: parsed.data.answer || null,
        knowledge_topics: parsed.data.knowledge_topics,
        status: "new",
      });
      if (error) return Response.json({ error: "Could not save your feedback." }, { status: 500 });
      return Response.json({ ok: true });
    } catch (error) {
      console.error("[chat-feedback]", error);
      return Response.json({ error: "Unexpected error." }, { status: 500 });
    }
  } } },
});
