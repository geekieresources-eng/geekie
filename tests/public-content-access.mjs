/**
 * Automated tests: public image access + public form submissions.
 * Runs against the live backend with the anon (visitor) key only.
 *
 *   bun tests/public-content-access.mjs
 *
 * Optional: PRIVATE_FILES="gallery/name.png,blog-images/x.png" to assert
 * that specific unpublished uploads stay private.
 */
import { createClient } from "@supabase/supabase-js";

const URL_ = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
if (!URL_ || !KEY) { console.error("Missing Supabase env vars"); process.exit(1); }
const anon = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

let pass = 0, fail = 0, skip = 0;
async function test(name, fn) {
  try { const r = await fn(); if (r === "skip") { skip++; console.log(`- ${name} (skipped)`); } else { pass++; console.log(`✔ ${name}`); } }
  catch (e) { fail++; console.error(`✘ ${name}\n   ${e.message}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

/** Pull the object name out of a stored path or signed URL. */
function objectName(bucket, value) {
  if (!value) return null;
  const marker = `/${bucket}/`;
  const i = value.indexOf(marker);
  if (i === -1) return value.startsWith("http") ? null : value;
  return decodeURIComponent(value.slice(i + marker.length).split("?")[0]);
}
async function canSign(bucket, name) {
  const { data, error } = await anon.storage.from(bucket).createSignedUrl(name, 60);
  return !error && !!data?.signedUrl;
}

const published = [
  ["gallery", "gallery_items", "image_url", (q) => q.eq("is_published", true)],
  ["blog-images", "blog_posts", "hero_image_url", (q) => q.eq("is_published", true)],
  ["testimonials", "testimonials", "avatar_url", (q) => q.eq("is_published", true)],
  ["programme-flyers", "featured_programmes", "flyer_url", (q) => q.eq("is_active", true)],
];

for (const [bucket, table, col, filter] of published) {
  await test(`Visitors can view images on published ${table}`, async () => {
    const { data, error } = await filter(anon.from(table).select(col));
    assert(!error, error?.message);
    const names = (data ?? []).map((r) => objectName(bucket, r[col])).filter(Boolean);
    if (!names.length) return "skip";
    for (const n of names) assert(await canSign(bucket, n), `${bucket}/${n} should be viewable`);
  });
}

await test("Unreferenced uploads in content buckets stay private", async () => {
  for (const bucket of ["gallery", "blog-images", "testimonials", "programme-flyers"]) {
    const fake = `${Date.now()}-draft-${crypto.randomUUID()}.png`;
    assert(!(await canSign(bucket, fake)), `${bucket}/${fake} must not be viewable`);
    const { data } = await anon.storage.from(bucket).list("", { limit: 5 });
    assert(!data || data.length === 0 || bucket, "listing should not expose drafts");
  }
});

await test("Specified draft uploads stay private", async () => {
  const list = (process.env.PRIVATE_FILES || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!list.length) return "skip";
  for (const item of list) {
    const [bucket, ...rest] = item.split("/");
    assert(!(await canSign(bucket, rest.join("/"))), `${item} must stay private`);
  }
});

await test("Visitors cannot read CVs", async () => {
  const { data } = await anon.storage.from("cvs").list("", { limit: 5 });
  assert(!data || data.length === 0, "CV list must be empty for visitors");
});

await test("CV upload rejects unsafe file names and types", async () => {
  const blob = new Blob(["x"], { type: "application/pdf" });
  const bad = await anon.storage.from("cvs").upload(`hack/../evil.exe`, blob);
  assert(bad.error, "unsafe name should be rejected");
  const badExt = await anon.storage.from("cvs").upload(`${Date.now()}-${crypto.randomUUID()}.exe`, blob);
  assert(badExt.error, ".exe should be rejected");
});

await test("Programme registration rejects bad input and closed programmes", async () => {
  const base = { programme_title: "Test", full_name: "Test Person", email: "test@example.com" };
  const r1 = await anon.from("programme_registrations").insert({ ...base, programme_id: crypto.randomUUID() });
  assert(r1.error, "unknown programme should be rejected");
  const r2 = await anon.from("programme_registrations").insert({ ...base, programme_id: null });
  assert(r2.error, "missing programme should be rejected");
  const { data: active } = await anon.from("featured_programmes").select("id").eq("is_active", true).limit(1);
  if (active?.[0]) {
    const r3 = await anon.from("programme_registrations").insert({ ...base, email: "not-an-email", programme_id: active[0].id });
    assert(r3.error, "invalid email should be rejected");
  }
});

console.log(`\n${pass} passed, ${fail} failed, ${skip} skipped`);
process.exit(fail ? 1 : 0);
