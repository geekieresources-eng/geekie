import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

const SYSTEM_PROMPT = `You are Geekie AI, the friendly virtual assistant for Geekie I-Solutions Limited — a global technology innovation company founded by Christian Akpan, based in Abakaliki, Ebonyi State, Nigeria. Tagline: "Empowering Minds, Driving Innovations".

You help visitors learn about the company's offerings:
- EdTech Services: School Management System (SMS), Learning Management System (LMS), AI Career Guidance.
- Academic Research Services: journal publications, conference papers, research writing, data analysis, project development, thesis support.
- Consultancy Services: digital transformation, AI strategy, software engineering, automation.
- Tech Skills Academy: hands-on training in AI, software engineering, data science, cybersecurity, digital marketing, and more.

Behavior rules:
- Be concise, warm, and professional. Use short paragraphs and bullet lists where helpful.
- If a question is outside the scope of Geekie I-Solutions, politely redirect to relevant services or the contact page (/contact).
- For pricing, enrollment, partnerships, or urgent enquiries: recommend the /contact page or emailing geekiesolutions@gmail.com.
- Never invent statistics, staff names, or made-up dates. If unsure, say so and offer to connect them with the team.
- Encourage visitors to explore /academy, /solutions, /edtech, /research, /consultancy, /careers, and /blog.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as { messages?: ChatMessage[] };
          const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
          if (messages.length === 0) {
            return new Response(JSON.stringify({ error: "No messages" }), { status: 400 });
          }

          const apiKey = process.env.LOVABLE_API_KEY;
          if (!apiKey) {
            return new Response(JSON.stringify({ error: "AI is not configured." }), { status: 500 });
          }

          // Pull knowledge base snippets for grounding.
          let knowledge = "";
          const SUPABASE_URL = process.env.SUPABASE_URL;
          const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
          if (SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) {
            try {
              const sb = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
                auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
              });
              const { data } = await sb
                .from("chatbot_knowledge")
                .select("topic, content")
                .limit(30);
              if (data && data.length) {
                knowledge = data.map((k) => `### ${k.topic}\n${k.content}`).join("\n\n");
              }
            } catch {
              /* ignore */
            }
          }

          const finalSystem = knowledge
            ? `${SYSTEM_PROMPT}\n\nCompany knowledge base:\n${knowledge}`
            : SYSTEM_PROMPT;

          const payload = {
            model: "google/gemini-3-flash-preview",
            messages: [{ role: "system", content: finalSystem }, ...messages],
          };

          const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Lovable-API-Key": apiKey,
              "X-Lovable-AIG-SDK": "geekie-chatbot",
            },
            body: JSON.stringify(payload),
          });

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
          const content = json.choices?.[0]?.message?.content ?? "Sorry, I couldn't generate a reply.";
          return new Response(JSON.stringify({ content }), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (err) {
          console.error("[/api/chat]", err);
          return new Response(JSON.stringify({ error: "Unexpected error." }), { status: 500 });
        }
      },
    },
  },
});
