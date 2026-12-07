import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const fieldsSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).regex(/^[+()\d\s-]*$/).optional(),
  job_title: z.string().trim().min(2).max(160),
  cover_letter: z.string().trim().max(5000).optional(),
});

function clientIp(request: Request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

async function validSignature(file: File, extension: string) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const text = new TextDecoder().decode(bytes);
  if (extension === "pdf") return text.startsWith("%PDF-");
  if (extension === "docx") return bytes[0] === 0x50 && bytes[1] === 0x4b;
  return bytes.length >= 8 && [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every((v, i) => bytes[i] === v);
}

export const Route = createFileRoute("/api/public/job-application")({
  server: { handlers: { POST: async ({ request }) => {
    try {
      const length = Number(request.headers.get("content-length") ?? 0);
      if (length > 12 * 1024 * 1024) return Response.json({ error: "Application is too large." }, { status: 413 });
      const form = await request.formData();
      const parsed = fieldsSchema.safeParse(Object.fromEntries(["full_name", "email", "phone", "job_title", "cover_letter"].map((key) => [key, form.get(key) ?? ""])));
      if (!parsed.success) return Response.json({ error: "Please check your name, email, phone and cover letter." }, { status: 400 });
      const uploaded = form.get("cv");
      if (!(uploaded instanceof File) || uploaded.size === 0) return Response.json({ error: "Please attach your CV." }, { status: 400 });
      if (uploaded.size > 10 * 1024 * 1024) return Response.json({ error: "CV must be under 10 MB." }, { status: 413 });
      const extension = uploaded.name.split(".").pop()?.toLowerCase() ?? "";
      if (!["pdf", "doc", "docx"].includes(extension)) return Response.json({ error: "CV must be a PDF, DOC or DOCX file." }, { status: 415 });
      if (!(await validSignature(uploaded, extension))) return Response.json({ error: "The CV file does not match its extension." }, { status: 415 });

      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: allowed, error: rateError } = await supabaseAdmin.rpc("check_and_increment_rate_limit", { _key: `job-application:${clientIp(request)}`, _limit: 6, _window_seconds: 3600 });
      if (rateError) return Response.json({ error: "Applications are temporarily unavailable." }, { status: 503 });
      if (allowed === false) return Response.json({ error: "Too many applications from this connection. Please try again later." }, { status: 429 });
      const path = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabaseAdmin.storage.from("cvs").upload(path, uploaded, { contentType: uploaded.type || undefined, upsert: false });
      if (uploadError) return Response.json({ error: "We could not upload your CV. Please try again." }, { status: 500 });
      const { error } = await supabaseAdmin.from("applications").insert({
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        job_title: parsed.data.job_title,
        cover_letter: parsed.data.cover_letter || null,
        cv_url: path,
      });
      if (error) {
        await supabaseAdmin.storage.from("cvs").remove([path]);
        return Response.json({ error: "We could not submit your application. Please try again." }, { status: 500 });
      }
      return Response.json({ ok: true });
    } catch (error) {
      console.error("[job-application]", error);
      return Response.json({ error: "Unexpected error. Please try again." }, { status: 500 });
    }
  } } },
});
