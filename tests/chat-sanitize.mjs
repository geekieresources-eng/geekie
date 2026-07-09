/**
 * Chat sanitisation tests.
 *
 * Mirrors the ChatWidget markdown pipeline (react-markdown + remark-gfm +
 * rehype-sanitize) and asserts that safe elements render while unsafe HTML,
 * scripts, and dangerous URL schemes are stripped.
 *
 * Run: bun tests/chat-sanitize.mjs
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

function render(md) {
  return renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSanitize] },
      md,
    ),
  );
}

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); console.log(`✔ ${name}`); pass++; }
  catch (e) { console.error(`✘ ${name}\n   ${e.message}`); fail++; }
}
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

test("renders fenced code blocks", () => {
  const html = render("```js\nconst x = 1;\n```");
  expect(html.includes("<pre>") && html.includes("<code"), `no <pre><code>: ${html}`);
  expect(html.includes("const x = 1"), "code contents missing");
});

test("renders inline code", () => {
  const html = render("Use `npm run build` first.");
  expect(/<code[^>]*>npm run build<\/code>/.test(html), `inline code missing: ${html}`);
});

test("renders GFM tables with header + rows", () => {
  const html = render(
    "| Col A | Col B |\n|-------|-------|\n| a1    | b1    |\n| a2    | b2    |",
  );
  expect(html.includes("<table"), "no <table>");
  expect(html.includes("<thead>") && html.includes("<tbody>"), "no thead/tbody");
  expect(html.includes("<th>Col A</th>"), "header cell missing");
  expect(html.includes("<td>b2</td>"), "body cell missing");
});

test("renders blockquotes", () => {
  const html = render("> Wisdom from Geekie AI.");
  expect(html.includes("<blockquote>"), "no <blockquote>");
  expect(html.includes("Wisdom from Geekie AI."), "quote text missing");
});

test("strips raw <script> tags (leaving inert text)", () => {
  const html = render('Hello <script>alert("xss")</script> world');
  expect(!/<script/i.test(html), `script tag survived: ${html}`);
  // Text inside the stripped script becomes inert text content — that is safe.
});

test("strips inline event handlers", () => {
  const html = render('<img src="x" onerror="alert(1)" />');
  expect(!/onerror=/i.test(html), `onerror survived: ${html}`);
});

test("strips javascript: URLs in links", () => {
  const html = render("[click](javascript:alert(1))");
  expect(!/href="javascript:/i.test(html), `javascript: href survived: ${html}`);
});

test("strips <iframe> embeds", () => {
  const html = render('<iframe src="https://evil.example"></iframe>');
  expect(!/<iframe/i.test(html), `iframe survived: ${html}`);
});

test("strips <style> and style attributes", () => {
  const html = render('<style>body{display:none}</style><p style="color:red">hi</p>');
  expect(!/<style/i.test(html), "style tag survived");
  expect(!/style=/i.test(html), "style attribute survived");
});

test("keeps safe http(s) links and adds no dangerous attrs", () => {
  const html = render("[docs](https://example.com)");
  expect(/href="https:\/\/example\.com"/.test(html), `safe href missing: ${html}`);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
