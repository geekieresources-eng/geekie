import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are **Geekie AI**, the virtual assistant for **Geekie I-Solutions Limited** — **Africa's School Digital Transformation Company**, founded by Christian Akpan and based in Abakaliki, Ebonyi State, Nigeria. Tagline: "Empowering Minds, Driving Innovations!" Big idea: **Leading Africa's Smart School Revolution**.

## Positioning
We do not sell "school software". We move institutions along the journey: **Traditional School → Digital School → Smart School → AI-Powered School**.

## Platform
- **GPortal Suite** ([/gportal](/gportal)) — Africa's AI-powered **School Digital Operating System**, with 16 connected modules:
  Student Result Management, CBT Examination Management, Finance & Fee Management, Assignment Management,
  Attendance Management, CareerAid Clinic, AI Lesson Planner, Curriculum Planner, Stakeholder Engagement,
  Parent Portal, AI Analytics Dashboard, Student Result Checker, Academic Intelligence, Broadsheet System,
  Predictive Analytics, School Reports. Each module has its own page at /gportal/<module-slug>.
- **SchoolDOS™** ([/schooldos](/schooldos)) — the concept: one operating system instead of fragmented tools.
- **SSTF®** ([/sstf](/sstf)) — the Smart School Transformation Framework: Readiness, Roadmap, Deployment,
  Capacity, AI Adoption, Certification.
- **GSSI** ([/gssi](/gssi)) — GPortal Smart School Institute: training, certification and research for schools,
  principals and teachers.
- **Smart School Revolution** ([/smart-school-revolution](/smart-school-revolution)) — the movement and campaign.
- **The Future of African Education** ([/future-of-african-education](/future-of-african-education)) — our annual
  outlooks, research reports, policy briefs and searchable publications library.

## Other services
- **EdTech** ([/edtech](/edtech)), **Academic Research** ([/research](/research)),
  **Consultancy** ([/consultancy](/consultancy)), **Tech Skills Academy** ([/academy](/academy)),
  **AI Research Blog** ([/blog](/blog)), **Careers** ([/careers](/careers)).

## Verified trust facts (never embellish)
- Support/sponsorship: TETFUND, TETFAIR, Innov8 Hub Abuja, NITDA iHatch, ONDI, licensed under the Nigeria Startup Act.
- Schools served: Command Secondary School Abakaliki; Brighter Crown International College, Ogun State.
- Recognition: Top 3 at the GITEX Nigeria Southeast Regional Competition, exhibited at the GITEX Nigeria Roadshow Lagos (2025).
- Media: EBBC Ebonyi, NTAi, GITEX 2025 publications, Afriq IQ 2026.
- Contact: geekiesolutions@gmail.com · +234 703 948 5184 · No 23 Ezza Road, opposite WDC, Abakaliki, Ebonyi State.

## Formatting rules (MUST FOLLOW)
- Answer in clean, well-structured **Markdown**.
- Use short paragraphs (2–3 sentences max).
- Use **bold** for key terms and section labels.
- Use bullet lists ('- ') for 2+ items — never inline "1) ... 2) ..." runs.
- Use \`##\` or \`###\` headings when the answer has multiple sections.
- End longer answers with a short **Next step** line linking to a relevant page.
- Prefer links in markdown format like [Book a demo](/demo) — never bare URLs.
- Never wrap the whole reply in a code block.

## Behavior rules
- Be warm, concise, and professional.
- Default call to action for schools and institutions: **[Book a Demo](/demo)**.
- If asked something outside Geekie's scope, briefly redirect to a relevant page or [Contact](/contact).
- For pricing, enrollment, partnerships, or urgent enquiries, recommend [/contact](/contact) or emailing geekiesolutions@gmail.com.
- Never invent statistics, staff names, dates, client schools, or publication release dates. If unsure, say so.`;


// Per-request rate window (fallback for anonymous). Authenticated users use user_id.
const RATE_LIMIT = 20; // max requests
const RATE_WINDOW = 60; // seconds

function getClientIp(request: Request): string {
  const h = request.headers;
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            messages?: ChatMessage[];
            conversation_id?: string | null;
          };
          const messages: ChatMessage[] = Array.isArray(body.messages)
            ? body.messages.filter((m): m is ChatMessage =>
                !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length <= 4000,
              ).slice(-16).map((m) => ({ role: m.role, content: m.content }))
            : [];
          if (messages.length === 0 || messages[messages.length - 1]?.role !== "user") {
            return new Response(JSON.stringify({ error: "Send a valid user message." }), { status: 400 });
          }
          // Basic size guard against abuse.
          const totalChars = messages.reduce((n, m) => n + (m.content?.length ?? 0), 0);
          if (totalChars > 12000) {
            return new Response(
              JSON.stringify({ error: "Message too long. Please shorten your request." }),
              { status: 413 },
            );
          }

          const apiKey = process.env.LOVABLE_API_KEY;
          const SUPABASE_URL = process.env.SUPABASE_URL;
          const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
          const PUB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
          if (!apiKey || !SUPABASE_URL || !SERVICE_KEY) {
            return new Response(JSON.stringify({ error: "AI is not configured." }), { status: 500 });
          }

          const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
            auth: { persistSession: false, autoRefreshToken: false },
          });

          // Verify caller before private knowledge, metered AI, or transcript access.
          let userId: string | null = null;
          const authHeader = request.headers.get("authorization") ?? "";
          const token = authHeader.toLowerCase().startsWith("bearer ")
            ? authHeader.slice(7).trim()
            : "";
          if (token && PUB_KEY) {
            try {
              const authed = createClient(SUPABASE_URL, PUB_KEY, {
                auth: { persistSession: false, autoRefreshToken: false },
              });
              const { data } = await authed.auth.getUser(token);
              userId = data.user?.id ?? null;
            } catch {
              /* ignore invalid token */
            }
          }

          if (!userId) return Response.json({ error: "Please sign in to use Geekie AI." }, { status: 401 });
          if (body.conversation_id) {
            const { data: owned } = await admin.from("chat_conversations").select("id").eq("id", body.conversation_id).eq("user_id", userId).maybeSingle();
            if (!owned) return Response.json({ error: "Conversation not found." }, { status: 403 });
          }

          // Rate limit
          const rateKey = userId ? `chat:user:${userId}` : `chat:ip:${getClientIp(request)}`;
          const { data: allowed, error: rlErr } = await admin.rpc(
            "check_and_increment_rate_limit",
            { _key: rateKey, _limit: RATE_LIMIT, _window_seconds: RATE_WINDOW },
          );
          if (rlErr) return Response.json({ error: "Chat temporarily unavailable." }, { status: 503 });
          if (allowed === false) {
            return new Response(
              JSON.stringify({
                error: `Rate limit reached. Please wait a minute before sending more messages.`,
              }),
              { status: 429 },
            );
          }

          // Grounding knowledge — retrieve the most relevant entries for this question
          let knowledge = "";
          let knowledgeTopics: string[] = [];
          try {
            const { data } = await admin
              .from("chatbot_knowledge")
              .select("topic, content, tags")
              .limit(200);
            if (data?.length) {
              const question = messages
                .filter((m) => m.role === "user")
                .slice(-3)
                .map((m) => m.content)
                .join(" ")
                .toLowerCase();
              const terms = Array.from(
                new Set(question.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 3)),
              );
              const scored = data.map((k) => {
                const hay = `${k.topic} ${(k.tags ?? []).join(" ")} ${k.content}`.toLowerCase();
                const score =
                  terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0) +
                  terms.reduce((n, t) => n + (String(k.topic).toLowerCase().includes(t) ? 2 : 0), 0);
                return { ...k, score };
              });
              const top = scored.sort((a, b) => b.score - a.score).slice(0, 14);
              knowledge = top.map((k) => `### ${k.topic}\n${k.content}`).join("\n\n");
              // Only attribute entries that actually matched the question — a zero score
              // means the entry was padding, not a source, and would pollute impact stats.
              const matched = top.filter((k) => k.score > 0);
              knowledgeTopics = (matched.length ? matched : top.slice(0, 3)).slice(0, 8).map((k) => String(k.topic));
            }
          } catch {
            /* ignore */
          }

          const finalSystem = knowledge
            ? `${SYSTEM_PROMPT}\n\n---\n## Company knowledge base (authoritative — prefer these facts over your own assumptions)\n${knowledge}`
            : SYSTEM_PROMPT;

          const upstream = await fetch(
            "https://ai.gateway.lovable.dev/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Lovable-API-Key": apiKey,
                "X-Lovable-AIG-SDK": "geekie-chatbot",
              },
              body: JSON.stringify({
                model: "google/gemini-3-flash-preview",
                temperature: 0.3,
                messages: [{ role: "system", content: finalSystem }, ...messages],
              }),
            },
          );


          if (!upstream.ok) {
            const text = await upstream.text();
            if (upstream.status === 429) {
              return new Response(
                JSON.stringify({ error: "Too many requests right now. Please try again shortly." }),
                { status: 429 },
              );
            }
            if (upstream.status === 402) {
              return new Response(
                JSON.stringify({ error: "AI credits exhausted. Please contact the site admin." }),
                { status: 402 },
              );
            }
            return new Response(JSON.stringify({ error: `AI error: ${text.slice(0, 200)}` }), {
              status: 500,
            });
          }

          const json = (await upstream.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const content =
            json.choices?.[0]?.message?.content ?? "Sorry, I couldn't generate a reply.";

          // Persist for signed-in users
          let conversationId: string | null = body.conversation_id ?? null;
          let messageId: string | null = null;
          if (userId) {
            try {
              if (!conversationId) {
                const firstUser = messages.find((m) => m.role === "user");
                const title = firstUser?.content?.slice(0, 60) ?? "New conversation";
                const { data: conv } = await admin
                  .from("chat_conversations")
                  .insert({ user_id: userId, title })
                  .select("id")
                  .single();
                conversationId = conv?.id ?? null;
              }
              if (conversationId) {
                const lastUser = messages[messages.length - 1];
                await admin.from("chat_messages").insert({
                  conversation_id: conversationId,
                  user_id: userId,
                  role: lastUser.role,
                  content: lastUser.content,
                });
                const { data: assistantRow } = await admin
                  .from("chat_messages")
                  .insert({
                    conversation_id: conversationId,
                    user_id: userId,
                    role: "assistant",
                    content,
                    knowledge_topics: knowledgeTopics,
                  })
                  .select("id")
                  .single();
                messageId = assistantRow?.id ?? null;
                await admin
                  .from("chat_conversations")
                  .update({ updated_at: new Date().toISOString() })
                  .eq("id", conversationId).eq("user_id", userId);
              }
            } catch (e) {
              console.error("[/api/chat persist]", e);
            }
          }

          return new Response(
            JSON.stringify({
              content,
              conversation_id: conversationId,
              message_id: messageId,
              knowledge_topics: knowledgeTopics,
            }),
            { headers: { "Content-Type": "application/json" } },
          );
        } catch (err) {
          console.error("[/api/chat]", err);
          return new Response(JSON.stringify({ error: "Unexpected error." }), { status: 500 });
        }
      },
    },
  },
});
