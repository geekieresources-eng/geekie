import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Geekie I-Solutions" },
      { name: "description", content: "Terms governing use of Geekie I-Solutions Limited's website, training, and software services." },
      { property: "og:title", content: "Terms & Conditions — Geekie I-Solutions" },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <LegalLayout eyebrow="Legal" title="Terms & Conditions" description="The terms governing your use of our website, training programmes, and services.">
      <h2>1. Website Usage</h2>
      <p>By accessing this website you agree to these Terms. If you do not agree, please do not use the site.</p>

      <h2>2. Service Terms</h2>
      <p>Our services include software engineering, consultancy, training, and AI-powered tools. Specific engagements are governed by separate written agreements.</p>

      <h2>3. Training Terms</h2>
      <p>Course delivery, schedule, certification, and assessment policies are described per course. Misuse, harassment, or violation of academic integrity may result in removal without refund.</p>

      <h2>4. Software Services</h2>
      <p>Custom software is delivered against an agreed scope. Acceptance, support, and warranty terms are defined in the underlying contract.</p>

      <h2>5. Intellectual Property</h2>
      <p>All content, software, branding, and curricula are owned by Geekie I-Solutions Limited or its licensors. You may not copy, redistribute, or create derivative works without written permission.</p>

      <h2>6. Payment Terms</h2>
      <p>Fees are payable as quoted and in the currency stated. Late payment may attract interest or suspension of services.</p>

      <h2>7. Refund Policy</h2>
      <p>Refunds are considered on a case-by-case basis as described in each course or service agreement.</p>

      <h2>8. User Responsibilities</h2>
      <p>You agree to provide accurate information, respect other users, and not misuse the website or services.</p>

      <h2>9. Limitation of Liability</h2>
      <p>To the maximum extent permitted by law, we are not liable for indirect, incidental, or consequential damages arising from use of the website or services.</p>

      <h2>10. Termination</h2>
      <p>We may suspend or terminate access for breach of these Terms or applicable law.</p>

      <h2>11. Governing Law</h2>
      <p>These Terms are governed by the laws of the Federal Republic of Nigeria. Disputes will be resolved in the courts of Ebonyi State, Nigeria.</p>
    </LegalLayout>
  ),
});
