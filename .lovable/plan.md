# Geekie I-Solutions — Build Plan

The brief is enormous (12+ public pages, admin CMS, AI chatbot, daily AI blog engine, auth, careers/CV uploads, newsletter, legal). Shipping all of it in one pass would produce shallow, broken surfaces. I'll deliver it in 4 phases so each layer is genuinely enterprise-grade.

## Phase 1 — Brand foundation & marketing site (this turn)

Goal: a cinematic, on-brand public website you can show to clients today.

- Design system in `src/styles.css`: sky-blue / deep-blue / white + orange accent, oklch tokens, gradients, glows, shadows, motion utilities. Typography pairing tuned for tech-enterprise feel.
- Global shell: sticky nav with logo, mega-footer, smooth section transitions.
- Pages:
  - **Home** — hero (headline + 3 CTAs), trust strip (20+ yrs, 40k+ trained, 22+ states, certifications), solutions grid, academy preview, founder spotlight, CTA band.
  - **About** — corporate narrative, mission/vision, capability pillars.
  - **Founder** — Mr. Christian Akpan executive profile with photo, bio, expertise grid, certifications (Microsoft, IBM, Cisco, Meta, CompTIA, Coursera, Udemy).
  - **Solutions** — EdTech, Software Engineering, Data Science & AI, Business Analytics, Digital Transformation (product-style cards + detail sections).
  - **Academy** — 13 courses listed with overview / skills / duration; "Register" opens a `mailto:geekiesolutions@gmail.com` prefilled form (no backend yet).
  - **Leadership** — board / advisory / leadership placeholders ready for real bios.
  - **Careers** — open roles, internships, graduate program (mailto applications for now).
  - **Contact** — Abakaliki address, email, contact form (mailto), socials.
  - **Legal** — Privacy, Terms, Cookie Policy, FAQ, Sitemap.
- SEO: per-route `head()` with unique title/description/OG, `robots.txt`, `/sitemap.xml`, `llms.txt`, Organization + FAQ JSON-LD.
- Logo + founder photo wired via Lovable Assets (no binaries in repo).
- Generated hero / section imagery via image-gen, on-brand.

## Phase 2 — Backend (Lovable Cloud)

Enables everything dynamic:
- Auth (admin + applicants), roles via `user_roles` table.
- Tables: courses, course_registrations, job_postings, applications (+ CV file storage), testimonials, blog_posts, newsletter_subscribers, contact_messages, chatbot_knowledge.
- Replace mailto forms with real submissions + email notifications.
- CV upload to storage bucket.

## Phase 3 — AI layer (Lovable AI Gateway)

- **Geekie AI chatbot** — floating widget, streaming chat, grounded on `chatbot_knowledge` table (services, courses, FAQs). Model: `google/gemini-3-flash-preview`.
- **AI Blog Engine** — server function that generates 5 SEO-optimized articles/day across AI, software, cybersecurity, cloud, data science, jobs, future skills. Stored in `blog_posts`, scheduled via pg_cron hitting an `/api/public/cron/generate-blog` route with a secret header. Article pages with JSON-LD Article schema.

## Phase 4 — Admin CMS

Authenticated `/admin` dashboard to manage users, blog, courses, services, testimonials, gallery, careers, applications, chatbot knowledge, plus analytics overview.

## Technical notes

- Stack stays on TanStack Start + Tailwind v4 + shadcn (already scaffolded).
- All colors via semantic tokens — no hardcoded hex in components.
- File-based routes under `src/routes/`; legal/marketing as static routes with rich `head()`.
- Cloud (Supabase under the hood) enabled at start of Phase 2.
- AI calls server-side only; `LOVABLE_API_KEY` never exposed.

## What I need from you

Confirm: **start with Phase 1 now**, then I enable Lovable Cloud and continue with Phase 2 in the next turn? Or would you rather I jump straight to enabling Cloud first so Phase 1 + auth scaffolding land together?
