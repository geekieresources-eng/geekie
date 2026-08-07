import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DemoRequest = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  organisation: z.string().trim().min(2).max(160),
  role: z.string().trim().max(80),
  size: z.string().trim().max(80),
  moduleSlug: z.string().trim().max(80).optional().default("full-suite"),
  moduleTitle: z.string().trim().max(160).optional().default("Full GPortal Suite"),
  preferred: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(4000).optional().default(""),
  source: z.string().trim().max(60).optional().default("demo-page"),
  ctaType: z.string().trim().max(30).optional().default("demo"),
});


export type DemoRequestInput = z.infer<typeof DemoRequest>;

function esc(v: string) {
  return v.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

export const submitDemoRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DemoRequest.parse(input))
  .handler(async ({ data }) => {
    const notes = [
      `Role: ${data.role}`,
      `Institution size: ${data.size}`,
      `Module of interest: ${data.moduleTitle}`,
      `Phone: ${data.phone || "—"}`,
      `Preferred date/time: ${data.preferred || "—"}`,
      "",
      data.message || "(no additional notes)",
    ].join("\n");

    // 1. Persist the lead
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      organisation: data.organisation,
      subject: "Demo request — GPortal Suite",
      message: notes,
    });
    if (error) throw new Error(error.message);

    // 1b. Persist the structured lead used by the admin analytics view
    const { error: leadError } = await supabaseAdmin.from("demo_leads").insert({
      full_name: data.name,
      email: data.email,
      phone: data.phone || null,
      organisation: data.organisation,
      role: data.role,
      institution_size: data.size,
      module_slug: data.moduleSlug || "full-suite",
      module_title: data.moduleTitle || "Full GPortal Suite",
      preferred_slot: data.preferred || null,
      message: data.message || null,
      source: data.source || "demo-page",
      cta_type: data.ctaType || "demo",
    });
    if (leadError) console.error("[demo] lead insert failed", leadError.message);


    const delivery = { confirmationEmail: false, salesEmail: false, crmWebhook: false };

    // 2. Email confirmation + internal sales alert (skipped silently if unconfigured)
    const resendKey = process.env["RESEND_API_KEY"];
    const from = process.env["EMAIL_FROM"] ?? "Geekie I-Solutions <onboarding@resend.dev>";
    const salesInbox = "geekiesolutions@gmail.com";

    if (resendKey) {
      const send = async (to: string, subject: string, html: string) => {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: [to], subject, html, reply_to: salesInbox }),
        });
        if (!res.ok) {
          console.error(`[demo] Resend failed [${res.status}]: ${await res.text()}`);
          return false;
        }
        return true;
      };

      delivery.confirmationEmail = await send(
        data.email,
        "Your GPortal Suite demo request — Geekie I-Solutions",
        `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:560px;margin:auto;color:#0f172a">
           <h2 style="color:#0b3b74;margin:0 0 12px">Thank you, ${esc(data.name)}.</h2>
           <p>We have received your request for a guided demonstration of <strong>GPortal Suite</strong> for
              <strong>${esc(data.organisation)}</strong>.</p>
           <p>A member of our team will contact you to confirm a date and time.
              Your preferred slot: <strong>${esc(data.preferred || "not specified")}</strong>.</p>
           <p style="margin-top:20px;font-size:13px;color:#475569">
             Geekie I-Solutions Limited · Empowering Minds, Driving Innovations!<br/>
             +234 703 948 5184 · geekiesolutions@gmail.com
           </p>
         </div>`,
      );

      delivery.salesEmail = await send(
        salesInbox,
        `New demo request — ${data.organisation}`,
        `<div style="font-family:system-ui,Arial,sans-serif">
           <h3>New GPortal Suite demo request</h3>
           <p><strong>Name:</strong> ${esc(data.name)}<br/>
              <strong>Email:</strong> ${esc(data.email)}<br/>
              <strong>Phone:</strong> ${esc(data.phone || "—")}<br/>
              <strong>Institution:</strong> ${esc(data.organisation)}<br/>
              <strong>Role:</strong> ${esc(data.role)}<br/>
              <strong>Size:</strong> ${esc(data.size)}<br/>
              <strong>Preferred:</strong> ${esc(data.preferred || "—")}</p>
           <pre style="white-space:pre-wrap">${esc(data.message || "(no additional notes)")}</pre>
         </div>`,
      );
    }

    // 3. CRM / automation webhook (Zapier, Make, HubSpot, n8n…)
    const webhook = process.env["CRM_WEBHOOK_URL"];
    if (webhook) {
      try {
        const res = await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "geekie-website",
            type: "demo_request",
            submittedAt: new Date().toISOString(),
            ...data,
          }),
        });
        delivery.crmWebhook = res.ok;
        if (!res.ok) console.error(`[demo] CRM webhook failed [${res.status}]: ${await res.text()}`);
      } catch (e) {
        console.error("[demo] CRM webhook error", e);
      }
    }

    return { ok: true as const, delivery };
  });
