import assert from "node:assert/strict";
import { test } from "node:test";
import { parseFeed, articleHtml, overlaps, slugify } from "../src/lib/blog-topics";
import { offers, serviceCopy, isPreview } from "../src/lib/service-copy";
import groups from "../src/lib/blog-consolidation.json";
import { buildPageMetadata, stringifyJsonLd } from "../src/lib/seo";
import ContactInquiry from "../src/models/ContactInquiry";

const url = "https://shopify.dev/changelog/inventory";
const feed = ["https://shopify.dev/changelog/feed.xml", "full-stack-website-development", "Ecommerce"];
const now = Date.parse("2026-12-31");
const xml = `<rss><channel><item><title>Track stock and inventory in bins</title><link>${url}</link><pubDate>2026-12-18</pubDate><description>Example only</description></item></channel></rss>`;

test("trusted recent articles only", () => {
  assert.equal(parseFeed(xml, feed, now)[0]?.url, "https://shopify.dev/changelog/posts/inventory");
  assert.equal(parseFeed(xml.replace(url, "https://example.com"), feed, now).length, 0);
  assert.equal(parseFeed(xml.replace("2026-12-18", "2025-12-18"), feed, now).length, 0);
  assert.equal(parseFeed(xml.replace("2026-12-18", "2027-12-18"), feed, now).length, 0);
  const atom = `<feed><entry><title>Checkout performance</title><link href="https://shopify.dev/test"/><updated>2026-12-26</updated></entry></feed>`;
  assert.equal(parseFeed(atom, feed, now).length, 1);
});

test("quality checks reject repeats and unsafe copy", () => {
  const title = "How to track inventory across stores";
  assert.ok(overlaps(title, "Track inventory across stores"));
  assert.equal(slugify(title), "how-to-track-inventory-across-stores");
  const source = parseFeed(xml, feed, now)[0];
  const draft = {
    title, excerpt: "Example of how to handle inventory in two stores before a customer arrives.",
    sections: ["One", "Two", "Three"].map(heading => ({ heading, body: "A practical test. ".repeat(50) })),
  };
  assert.ok(articleHtml(draft, source, [])?.includes(source.url));
  assert.equal(articleHtml(draft, source, [title]), null);
  assert.equal(articleHtml({ ...draft, title: title + "<script>" }, source, []), null);
  assert.equal(articleHtml({ ...draft, sections: [] }, source, []), null);
});

test("consolidation is acyclic and limited to the reviewed URLs", () => {
  const aliases = Object.values(groups).flat();
  assert.equal(new Set(aliases).size, 76);
  assert.ok(aliases.every(alias => !Object.hasOwn(groups, alias)));
});

test("quote form data persists without a phone number", async () => {
  const lead = new ContactInquiry({ name: "Test", email: "qa@example.org", service: "Help me choose", message: "Quote" });
  await lead.validate();
  assert.equal(lead.phone, "");
  assert.equal(lead.status, "new");
});

test("preview text is replaced while custom copy survives", () => {
  const slug = "app-development";
  const service = { ...offers[slug], slug, image: "/22.png", duration: "5 days", category: "Apps", pricingPlans: [] };
  const description = "A short service description will appear here";
  assert.ok(isPreview(description));
  assert.equal(serviceCopy({ ...service, description }).description, offers[slug].description);
  assert.equal(serviceCopy({ ...service, description: "A custom description" }).description, "A custom description");
});

test("single brand and safe structured data", () => {
  const page = buildPageMetadata({ title: "Services | Quzex | Quzex", description: "Services", path: "/services" });
  assert.equal(page.title, "Services | Quzex");
  assert.ok(!stringifyJsonLd({ title: "</script>" }).includes("<"));
});
