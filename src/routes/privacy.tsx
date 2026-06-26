import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Geekie I-Solutions" },
      { name: "description", content: "How Geekie I-Solutions Limited collects, uses, and protects your personal information." },
      { property: "og:title", content: "Privacy Policy — Geekie I-Solutions" },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <LegalLayout eyebrow="Legal" title="Privacy Policy" description="How we collect, use, and protect your personal information.">
      <h2>1. Introduction</h2>
      <p>Geekie I-Solutions Limited ("we", "us", "our") respects your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard information when you visit our website, register for training, or use our services.</p>

      <h2>2. Information We Collect</h2>
      <ul>
        <li>Identification data (name, email, phone, address) you submit through forms.</li>
        <li>Training and registration information.</li>
        <li>Communication records (emails, support tickets, chat transcripts).</li>
        <li>Usage data (pages visited, device type, browser, referral source).</li>
      </ul>

      <h2>3. Personal Data Handling</h2>
      <p>We process personal data lawfully, fairly, and transparently, in accordance with the Nigeria Data Protection Act and recognised international privacy principles. We use data only for the purposes for which it was collected.</p>

      <h2>4. Cookies</h2>
      <p>We use cookies and similar technologies to operate, secure, and improve our website. See our <a href="/cookies">Cookie Policy</a> for details.</p>

      <h2>5. Third-Party Services</h2>
      <p>We may use third-party providers for analytics, email, hosting, and payments. These providers process data on our behalf under contractual safeguards.</p>

      <h2>6. Data Security</h2>
      <p>We apply administrative, technical, and physical safeguards designed to protect personal data. No system is perfectly secure; we continuously review and improve our controls.</p>

      <h2>7. Your Rights</h2>
      <ul>
        <li>Access, correct, or delete your personal data.</li>
        <li>Object to or restrict certain processing.</li>
        <li>Withdraw consent at any time.</li>
        <li>Lodge a complaint with the Nigeria Data Protection Commission.</li>
      </ul>

      <h2>8. Communications</h2>
      <p>We may send you transactional emails (e.g. course confirmations) and, with your consent, marketing communications. You can unsubscribe at any time.</p>

      <h2>9. AI Interactions</h2>
      <p>When you interact with our AI assistant, your inputs may be processed by us and our AI provider to generate responses. We do not use these inputs to identify you for advertising.</p>

      <h2>10. Training Registration Data</h2>
      <p>Registration information is used to provision your course, issue certificates, and provide ongoing support. We retain this data for as long as necessary to fulfil these purposes.</p>

      <h2>11. Contact</h2>
      <p>Questions about this policy can be sent to <a href="mailto:geekiesolutions@gmail.com">geekiesolutions@gmail.com</a>.</p>
    </LegalLayout>
  ),
});
