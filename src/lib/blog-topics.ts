import { XMLParser } from "fast-xml-parser";
import sanitizeHtml from "sanitize-html";

const feeds = [
  ["https://shopify.dev/changelog/feed.xml", "full-stack-website-development", "Ecommerce"],
  ["https://web.dev/feed.xml", "static-html-website", "Web Performance"],
  ["https://developer.chrome.com/static/blog/feed.xml", "dynamic-website-development", "Web Development"],
  ["https://nextjs.org/feed.xml", "full-stack-website-development", "Web Development"],
  ["https://developer.android.com/blog/atom.xml", "app-development", "Mobile Apps"],
  ["https://developers.google.com/search/blog/feed.xml", "static-html-website", "Search"],
] as const;

export type Topic = {
  title: string;
  url: string;
  date: string;
  summary: string;
  service: string;
  category: string;
};

function words(title: string) {
  return new Set(title.toLowerCase().replace(/next\.js/g, "nextjs").split(/[^a-z0-9]+/)
    .filter(w => w.length > 2 && !/^(the|a|for|and|are|can|your|how|what|why|with|from|quzex|into|you|this|that|will|should|does)$/.test(w))
    .map(w => w.replace(/s$/, "")));
}

export function overlaps(a: string, b: string) {
  const left = words(a);
  const right = words(b);
  const common = [...left].filter(w => right.has(w)).length;
  return a.trim().toLowerCase() === b.trim().toLowerCase() ||
    (common >= 3 && common / (left.size + right.size - common) >= 0.55);
}

export function slugify(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 87).replace(/^-+|-+$/g, "");
}

const plain = (value: unknown) => sanitizeHtml(String(value || ""), { allowedTags: [] })
  .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

export function parseFeed(xml: string, [feed, service, category]: readonly string[], now: number): Topic[] {
  if (/<!DOCTYPE/i.test(xml)) return [];
  const tree = new XMLParser({ ignoreAttributes: false, processEntities: false, parseTagValue: false }).parse(xml);
  const entries = tree.rss?.channel?.item ?? tree.feed?.entry ?? [];
  return [entries].flat().slice(0, 30).flatMap(item => {
    const link = [item.link].flat().find(l => typeof l === "string" || l?.["@_rel"] === "alternate" || !l?.["@_rel"]);
    const href = typeof link === "string" ? link : link?.["@_href"];
    const url = typeof href === "string" ? href.replace(/^https:\/\/shopify\.dev\/changelog\/(?!posts\/)/, "https://shopify.dev/changelog/posts/") : "";
    const stamp = Date.parse(item.pubDate || item.published || item.updated);
    if (!url || !URL.canParse(url) || new URL(url).origin !== new URL(feed).origin ||
        !Number.isFinite(stamp) || stamp > now || now - stamp > 30 * 86400000) return [];
    const title = plain(item.title?.["#text"] || item.title);
    const summary = plain(item.description || item.summary?.["#text"] || item.summary || item.content?.["#text"]);
    if (service === "full-stack-website-development" && feed.includes("shopify") &&
        !/checkout|payment|shipping|returns|inventory|customer account|discount|product page/i.test(title)) return [];
    if (!title || /quantum|security release|thank you|web store|devtools|extensions?|webgpu|garbage collection|android cli|crypto|security advisory|cve-\d|conference|recap|roundup|webinar|hackathon|office hours|vulnerability/i.test(title)) return [];
    return [{ title, summary: summary.slice(0, 10000), date: new Date(stamp).toISOString().slice(0, 10), url, service, category }];
  });
}

async function getFeed(feed: typeof feeds[number]) {
  const response = await fetch(feed[0], { cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error("Feed unavailable");
  return parseFeed(await response.text(), feed, Date.now());
}

async function discussionPoints() {
  const since = Math.floor(Date.now() / 1000) - 30 * 86400;
  const url = "https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=100&numericFilters=created_at_i>" + since;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
  if (!res.ok) return [];
  const result: { hits: { title: string; url?: string; points: number }[] } = await res.json();
  return result.hits.filter(hit => hit.title && hit.points >= 50);
}

export async function recentTopics() {
  const [results, discussions] = await Promise.all([
    Promise.allSettled(feeds.map(getFeed)), discussionPoints().catch(() => []),
  ]);
  if (results.every(item => item.status === "rejected")) throw new Error("No publisher feeds available");
  const score = (topic: Topic) => {
    const trending = discussions.some(hit => hit.url === topic.url || overlaps(topic.title, hit.title));
    const practical = /performance|search|commerce|checkout|mobile|\bform\b|payment|image|speed|navigation|accessibility|user experience|loading|cache|website|store|shipping|returns|inventory/i.test(topic.title);
    return Date.parse(topic.date) / 86400000 + (trending ? 12 : 0) + (practical ? 7 : 0);
  };
  return results.flatMap(item => item.status === "fulfilled" ? item.value : [])
    .map(topic => ({ topic, rank: score(topic) })).sort((a,b) => b.rank - a.rank).map(item => item.topic);
}

export async function evidence(topic: Topic) {
  if (topic.summary.length >= 550) return topic.summary;
  const page = await fetch(topic.url, { redirect: "error", signal: AbortSignal.timeout(5500), cache: "no-store" });
  if (!page.ok || !page.headers.get("content-type")?.includes("text/html")) return "";
  const html = await page.text();
  const body = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] ||
    html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  return body ? plain(body).slice(0, 11000) : topic.summary;
}

export function escapeText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export type Draft = { title: string; excerpt: string; sections: { heading: string; body: string }[] };

export function articleHtml(draft: Draft, source: Topic, history: string[]) {
  const { title, excerpt, sections } = draft;
  if (typeof title !== "string" || typeof excerpt !== "string" || !Array.isArray(sections) ||
      sections.length < 3 || sections.length > 7 || title.length > 96 || slugify(title).length < 16 ||
      excerpt.length < 65 || excerpt.length > 200 || history.some(t => overlaps(t, title)) ||
      sections.some(s => !s || typeof s.heading !== "string" || !s.heading.trim() || typeof s.body !== "string" || s.body.length < 150)) return null;
  const body = sections.map(s => s.body).join(" ");
  if (body.trim().split(/\s+/).length < 350 || new Set(sections.map(s => s.heading)).size !== sections.length ||
      /https?:|www\.|[<>]|lorem ipsum|as an ai|\[insert|guaranteed rankings|millions of visitors/i.test([title, excerpt, ...sections.flatMap(s => [s.heading, s.body])].join(" "))) return null;
  const html = sections.map(s => "<h2>" + escapeText(s.heading) + "</h2>" +
    s.body.split(/\n+/).filter(Boolean).map(p => "<p>" + escapeText(p) + "</p>").join("")).join("\n");
  return html + '<p>Source · <a href="' + escapeText(source.url) + '">' + escapeText(source.title) + '</a> (' + source.date + ')</p>';
}
