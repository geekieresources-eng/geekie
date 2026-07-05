/**
 * Automated security tests for chat + admin RLS and rate-limiting.
 *
 * Runs against the currently deployed Lovable Cloud backend using the anon
 * (publishable) key. No service-role key is required.
 *
 * Run with:  bun tests/security.mjs
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;
const APP_URL = process.env.APP_URL || "http://localhost:8080";

if (!SUPABASE_URL || !SUPABASE_ANON) {
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY env vars.");
  process.exit(1);
}

const anon = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let pass = 0;
let fail = 0;
async function test(name, fn) {
  try {
    await fn();
    console.log(`✔ ${name}`);
    pass++;
  } catch (e) {
    console.error(`✘ ${name}`);
    console.error(`   ${e.message}`);
    fail++;
  }
}
const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

// -------- RLS: chat_conversations / chat_messages --------
await test("anon cannot read chat_conversations", async () => {
  const { data, error } = await anon.from("chat_conversations").select("id").limit(1);
  // RLS should either return an error or an empty array; either is acceptable, but never non-empty rows.
  expect(!data || data.length === 0, `anon received ${data?.length ?? 0} rows`);
  if (error) expect(/permission|policy|denied/i.test(error.message) || true, "");
});

await test("anon cannot read chat_messages", async () => {
  const { data, error } = await anon.from("chat_messages").select("id").limit(1);
  expect(!data || data.length === 0, `anon received ${data?.length ?? 0} rows`);
  if (error) expect(true, "");
});

await test("anon cannot insert into chat_conversations", async () => {
  const { error } = await anon
    .from("chat_conversations")
    .insert({ user_id: "00000000-0000-0000-0000-000000000000", title: "hack" });
  expect(!!error, "insert unexpectedly succeeded");
});

// -------- RLS: gallery_items --------
await test("anon reads only published gallery_items", async () => {
  const { data, error } = await anon.from("gallery_items").select("id, is_published").limit(50);
  expect(!error, error?.message ?? "");
  const badRow = (data ?? []).find((r) => r.is_published === false);
  expect(!badRow, "anon received a draft gallery item");
});

await test("anon cannot insert gallery_items", async () => {
  const { error } = await anon
    .from("gallery_items")
    .insert({ title: "hack", image_url: "https://x/y.jpg" });
  expect(!!error, "anon insert unexpectedly succeeded");
});

// -------- RLS: job_postings / testimonials --------
await test("anon cannot insert job_postings", async () => {
  const { error } = await anon.from("job_postings").insert({ slug: "hack", title: "hack" });
  expect(!!error, "anon insert unexpectedly succeeded");
});

await test("anon cannot insert testimonials", async () => {
  const { error } = await anon
    .from("testimonials")
    .insert({ name: "hack", group_name: "Clients", quote: "x", rating: 5 });
  expect(!!error, "anon insert unexpectedly succeeded");
});

// -------- RLS: user_roles --------
await test("anon cannot read user_roles", async () => {
  const { data } = await anon.from("user_roles").select("role").limit(1);
  expect(!data || data.length === 0, "anon received user_roles rows");
});

await test("anon cannot self-elevate to admin", async () => {
  const { error } = await anon
    .from("user_roles")
    .insert({ user_id: "00000000-0000-0000-0000-000000000000", role: "admin" });
  expect(!!error, "anon insert unexpectedly succeeded");
});

// -------- Chat endpoint: input validation + rate limiting --------
await test("POST /api/chat rejects empty messages", async () => {
  const res = await fetch(`${APP_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [] }),
  });
  expect(res.status === 400, `expected 400, got ${res.status}`);
});

await test("POST /api/chat rejects oversized payload", async () => {
  const huge = "x".repeat(13000);
  const res = await fetch(`${APP_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: huge }] }),
  });
  expect(res.status === 413, `expected 413, got ${res.status}`);
});

await test("POST /api/chat enforces per-IP rate limit for anonymous", async () => {
  // Fire 25 tiny requests quickly; at least one should return 429.
  let got429 = false;
  for (let i = 0; i < 25; i++) {
    const res = await fetch(`${APP_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: `ping ${i}` }] }),
    });
    if (res.status === 429) {
      got429 = true;
      break;
    }
  }
  expect(got429, "no 429 seen after 25 requests — rate limit not active");
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
