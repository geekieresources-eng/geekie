import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const DemoPayload = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  organisation: z.string().trim().min(2).max(160),
  role: z.string().trim().max(80).optional().default(""),
  size: z.string().trim().max(80).optional().default(""),
  moduleSlug: z.string().trim().max(80).optional().default("full-suite"),
  moduleTitle: z.string().trim().max(160).optional().default("Full GPortal Suite"),
  preferred: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(4000).optional().default(""),
  source: z.string().trim().max(60).optional().default("demo-page"),
  ctaType: z.string().trim().max(30).optional().default("demo"),
});

const ContactPayload = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  organisation: z.string().trim().max(160).optional().default(""),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(2).max(4000),
});

const Body = z.object({
  id: z.string().trim().max(80),
  kind: z.enum(["demo", "contact"]),
  queuedAt: z.string().trim().max(40).optional(),
  payload: z.record(z.string(), z.unknown()),
});

export const Route = createFileRoute("/api/public/offline-sync")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: z.infer<typeof Body>;
        try {
          body = Body.parse(await request.json());
        } catch {
          return Response.json({ ok: false, error: "Invalid payload" }, { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const queuedNote = body.queuedAt ? `\n\n(Submitted offline at ${body.queuedAt}, delivered on reconnect.)` : "";

        if (body.kind === "contact") {
          const parsed = ContactPayload.safeParse(body.payload);
          if (!parsed.success) return Response.json({ ok: false, error: "Invalid contact payload" }, { status: 400 });
          const d = parsed.data;
          const { error } = await supabaseAdmin.from("contact_messages").insert({
            name: d.name,
            email: d.email,
            organisation: d.organisation || null,
            subject: d.subject || "Offline contact submission",
            message: `${d.message}${queuedNote}`,
          });
          if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
          return Response.json({ ok: true, kind: "contact" });
        }

        const parsed = DemoPayload.safeParse(body.payload);
        if (!parsed.success) return Response.json({ ok: false, error: "Invalid demo payload" }, { status: 400 });
        const d = parsed.data;

        const { error: leadError } = await supabaseAdmin.from("demo_leads").insert({
          full_name: d.name,
          email: d.email,
          phone: d.phone || null,
          organisation: d.organisation,
          role: d.role || null,
          institution_size: d.size || null,
          module_slug: d.moduleSlug,
          module_title: d.moduleTitle,
          preferred_slot: d.preferred || null,
          message: d.message ? `${d.message}${queuedNote}` : queuedNote.trim() || null,
          source: `offline:${d.source}`,
          cta_type: d.ctaType,
        });
        if (leadError) return Response.json({ ok: false, error: leadError.message }, { status: 500 });

        await supabaseAdmin.from("contact_messages").insert({
          name: d.name,
          email: d.email,
          organisation: d.organisation,
          subject: "Demo request — GPortal Suite (offline queue)",
          message: [
            `Role: ${d.role || "—"}`,
            `Institution size: ${d.size || "—"}`,
            `Module of interest: ${d.moduleTitle}`,
            `Phone: ${d.phone || "—"}`,
            `Preferred date/time: ${d.preferred || "—"}`,
            "",
            d.message || "(no additional notes)",
            queuedNote.trim(),
          ].join("\n"),
        });

        return Response.json({ ok: true, kind: "demo" });
      },
    },
  },
});
