import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Geekie I-Solutions" },
      { name: "description", content: "How we use cookies and similar technologies on the Geekie I-Solutions website." },
      { property: "og:title", content: "Cookie Policy — Geekie I-Solutions" },
      { property: "og:url", content: "/cookies" },
    ],
    links: [{ rel: "canonical", href: "/cookies" }],
  }),
  component: () => (
    <LegalLayout eyebrow="Legal" title="Cookie Policy" description="How we use cookies and similar technologies.">
      <h2>What are cookies?</h2>
      <p>Cookies are small text files stored on your device that help websites remember information about your visit.</p>

      <h2>How we use cookies</h2>
      <ul>
        <li><strong>Essential cookies</strong> — required for the site to function (e.g. session handling).</li>
        <li><strong>Analytics cookies</strong> — help us understand how visitors use the site so we can improve it.</li>
        <li><strong>Marketing cookies</strong> — used to measure campaign effectiveness and personalise messaging.</li>
        <li><strong>Preference cookies</strong> — remember choices such as language or theme.</li>
      </ul>

      <h2>Your choices</h2>
      <p>Most browsers let you control cookies through their settings. Disabling cookies may affect some site functionality.</p>

      <h2>Contact</h2>
      <p>Questions? Email <a href="mailto:geekiesolutions@gmail.com">geekiesolutions@gmail.com</a>.</p>
    </LegalLayout>
  ),
});
