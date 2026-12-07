import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const querySchema = z.object({
  bucket: z.enum(["blog-images", "gallery", "testimonials", "programme-flyers"]),
  path: z.string().min(1).max(300).regex(/^[a-zA-Z0-9][a-zA-Z0-9._\/-]*$/).refine((v) => !v.includes("..") && !v.includes("//")),
});

export const Route = createFileRoute("/api/public/content-image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const parsed = querySchema.safeParse({ bucket: url.searchParams.get("bucket"), path: url.searchParams.get("path") });
        if (!parsed.success) return new Response("Invalid image", { status: 400 });
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const supabaseUrl = process.env["SUPABASE_URL"];
        if (!key || !supabaseUrl) return new Response("Unavailable", { status: 503 });
        const client = createClient(supabaseUrl, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            headers.set("apikey", key);
            return fetch(input, { ...init, headers });
          } },
        });
        const { data, error } = await client.storage.from(parsed.data.bucket).download(parsed.data.path);
        if (error || !data) return new Response("Not found", { status: 404 });
        return new Response(await data.arrayBuffer(), {
          headers: {
            "Content-Type": data.type || "application/octet-stream",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
          },
        });
      },
    },
  },
});
