# Quzex | Google visibility and project inquiries

**31 December 2026 · quzex.co · Website development agency in Pakistan**

[Start with the 90-day checklist](ACTION-PLAN.md) · [Developer notes](findings/implementation.md) · [URL inventory](crawl.csv) · [Blog decisions](blog-review.csv)

## The decision

**Fix the path from search to a signed project before publishing more articles.** A prospective customer can find Quzex, click through to see work, hit a missing page, then encounter unfinished services or a form that may reject their request. These issues are within your control today. Getting to first place depends on the search, location, competitors and Google. No ranking or order volume is guaranteed. [Google’s SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

If time is limited, spend the first week making it possible to see the work, understand the offer and request a quote reliably. Then improve two offers using evidence from past orders. Judge success by qualified leads, paid projects and profit from organic search.

### Five fixes to start today

| Evidence | Business consequence | First change |
|---|---|---|
| Homepage, About, Services and Contact link to [/portfolio](https://quzex.co/portfolio), which returned 404 | Buyers lose the proof they came to see | Replace all five references with [/work](https://quzex.co/work) and redirect the old path |
| The form, API and database disagree about required fields | A visitor can fill the form and still receive a generic error | Align validation and test successful delivery, notifications and retry |
| [Full stack](https://quzex.co/services/full-stack-website-development) and [App development](https://quzex.co/services/app-development) show draft instructions in the page and search description | Half of the four service detail pages look unfinished | Replace both records and reject placeholder content at publication |
| 69 of 84 blog posts share their title with at least one other post | Readers have difficulty choosing a result and the team repeats work | Set the daily generator to draft, then review the largest group first |
| The homepage says “We delivers quality.” and links to a missing pricing section | Buyers cannot easily assess quality or budget | Remove the slogan, explain the offer and provide prices or a clear quotation process |

## What the crawl established

The [live sitemap](https://quzex.co/sitemap.xml) contained **99 URLs** comprising 11 main pages, four service details and 84 posts. All 99 returned HTTP 200, contained one H1 in the initial HTML and declared a matching canonical after normalizing the root slash. [Robots rules](https://quzex.co/robots.txt) allow public pages. The www homepage permanently redirected to the HTTPS apex domain. Keep this foundation. A successful response does not establish Google indexation.

| Finding | Action |
|---|---|
| 98 of 99 sitemap titles contain Quzex twice, sometimes as part of a longer phrase | Let the layout append the brand once. The services title can become “Web Development Services in Pakistan \| Quzex”. Check actual HTML after release |
| Archive pages 2–6 show different posts but all canonicalize to /blog | Set each valid page’s canonical to its own URL. Keep crawlable page links and make invalid page handling consistent. [Google pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) |
| The /home alias returned 200 without an H1 to the crawler while the source requests a redirect | Check the browser and headers. Prefer a permanent server redirect to / preserving category parameters if the alias is retired |
| Initial /work HTML showed filters and no project details between the hero and footer | Render initial projects on the server, link to standalone case studies and retain filters. Verify the rendered page in URL Inspection |
| None of the 84 posts had a relative HTML anchor beginning /services/ in the crawl | Add a natural link to the relevant offer and a project example in each retained article. Keep the general services navigation too |

## Which searches should lead to orders?

Pakistan is the starting market because the site explicitly targets it. These are **query hypotheses**, with no measured volume or rank. Confirm with past margins, actual locations of good customers and Search Console. If international work is more profitable, prioritize that market’s language, currency and project examples. Avoid creating a separate near-identical page for every city.

| Page | Visitor intent | Page content and next action |
|---|---|---|
| [Home](https://quzex.co/) | website development agency in Pakistan | Explain who you serve. Show a specific project, then “Request a website quote” and “See our work” |
| [Services](https://quzex.co/services) | compare web development services | Help visitors choose a business site, editable site, custom application or mobile app. Give examples, scope and price factors |
| [Static](https://quzex.co/services/static-html-website) | small business website development Pakistan | Rename the visible offer “Business websites” if accurate. Explain page count, content, hosting, edits and ongoing costs. Keep the URL |
| [Dynamic](https://quzex.co/services/dynamic-website-development) | website with admin panel Pakistan | Demonstrate what owners can edit, roles, training and maintenance. Show the editor in a real project |
| Full stack | hire a full-stack developer in Pakistan | Describe a specific workflow such as a client portal, data integrations, milestones, testing and handover. Explain what fits the displayed seven days |
| App development | app development company Pakistan | Specify the platforms actually supported and what the advertised 5–7 days covers. Distinguish prototype, release and support |
| Work, reviews and about | Quzex examples, team and references | Connect approved client quotes to project pages, real contributors and verifiable outcomes |
| [Contact](https://quzex.co/contact) | hire a developer or get an estimate | Lead with the form or jump to it. Keep booking as a secondary choice. State a reply time the team meets |

**Suggested first pair** if sales history is unavailable: business websites and editable websites. These are existing offers and let a small business owner answer a practical question about who maintains the site. If booked work favors full-stack applications, substitute that service. Build a redesign page only if Quzex can show a genuine before/after and has demand. Protect existing URLs during copy changes.

### Suggested copy to test

**Homepage headline** — “Website design and development for businesses in Pakistan.”  
**Supporting line** — “Tell us what your customers need to do on your site. We’ll outline the pages, features, timeline and cost.”  
**Primary action** — “Request a website quote”. **Secondary action** — “View client projects”.

For a team focused on redesigns, test “Turn your outdated website into a simpler way for customers to reach you.” Pair it with “Discuss my redesign” and a relevant example. Use consistent team language across pages. Compare qualified requests per landing session and lead quality. With low traffic, review buyer feedback and change one element at a time.

**Example service description** — “Need a website your team can update? See how Quzex plans editable pages, admin access and handover, then request a quote for your project.” Use only if the offer includes those features. Replace generic descriptions copied from the first paragraph with specific summaries.

### Make estimates easier to compare

A sample search for Pakistani business website packages surfaced [Website Pakistan](https://websitepakistan.com/pricing/) with page limits and support terms and [Aurave Studio](https://auravestudio.com/pricing) with package prices and separate recurring costs. This illustrates what a buyer can compare. It does not establish their Google positions or what Quzex should charge.

Publish one real example estimate from a completed job, with permission. Include scope, assumptions, delivery milestones, revisions, ownership, hosting, maintenance and exclusions. Quote PKR for local work and label any USD examples. For variable projects explain which three features change the estimate most. Link the pricing answer directly to the relevant service or quote form.

## Recover useful work from the blog

The [blog](https://quzex.co/blog) has **28 distinct title strings** across 84 articles. Thirteen repeated title groups cover 69 articles. Twelve posts share one custom-design-versus-templates title, eleven share a motion-design title and seven share a technical SEO title. Repeated titles are a review signal. They do not prove identical bodies, competing rankings or a penalty.

The daily schedule in vercel.json calls src/app/api/cron/generate-blog/route.ts with immediate publishing enabled. src/lib/blog-generator.ts selects from eight topics and adds digits when a slug already exists. This allows the same question to be published repeatedly. Google warns against [scaled content produced mainly to manipulate rankings](https://developers.google.com/search/docs/essentials/spam-policies). Require a genuine buyer question, original example and named human reviewer before publishing.

1. Open [the 84-row worksheet](blog-review.csv). Begin with the 12-page group. Add query, click, lead and backlink evidence. Read each article and identify the decision it helps a customer make.
2. Keep genuinely different articles with distinct titles, examples and internal links. For overlapping answers choose the URL with the strongest relevant history, combine useful sections and permanently redirect equivalent old URLs to it. Do not delete the entire group or redirect unrelated pages to the homepage.
3. Update source links and sitemap, test each redirect and destination, and inspect representative pages in Search Console. Compare combined clicks and leads for the group after four and eight weeks. Keep a rollback map.
4. Prioritize one price guide, one decision guide on editable versus static sites and one real redesign example. Each should answer costs, constraints and next steps. Update an existing useful post where possible.

## Build trust and earn mentions

A good first case study starts with what the client needed customers to do. Show the old problem, screenshots, delivery scope, constraints, changes and a measured result over a named period. If tracking was unavailable, document a verifiable deliverable and a client quote. Link from /work and the matching service. Finish with “Request a similar project”. Get permission before publishing customer details.

Check the homepage counters and the [review page](https://quzex.co/reviews) against records. The live review markup reports 20 ratings averaging 5 from constants. Remove unsupported ratings and hidden offers. [Implementation details and tests](findings/implementation.md) cover schema, accessibility, performance, AI discovery and form handling.

Ask past clients individually for honest reviews and propose useful launch stories with links from relevant client or partner sites. Track referral leads. Avoid purchased links, mass directory submissions and invented offices. Use a [Google Business Profile](https://support.google.com/business/answer/3038177) only if the business qualifies through real in-person customer contact. An online-only operation should focus on organic pages and reputable references.

## How to know whether the changes worked

Verify the quzex.co domain in Search Console, submit sitemap.xml, and inspect home, all four services, work, contact and a representative article. Record Google's chosen canonical, indexing reason and rendered content. Check Pages, Manual Actions, Security Issues and Core Web Vitals. Export [Search performance](https://support.google.com/webmasters/answer/7576553) by query, landing page, country and device. Separate branded queries. Prioritize relevant pages already gaining impressions, especially those close to page one.

Follow the [weekly scorecard](ACTION-PLAN.md). If impressions rise but clicks lag, revisit the search snippet and offer. If clicks rise without inquiries, test mobile delivery and relevance. If qualified prospects rarely sign, examine response speed, estimates and lost proposals. Do not use a high volume of page views as evidence of orders.

## Audit scope and limitations

This review covered public route templates, metadata, sitemap, crawler rules, middleware, CMS publication, service and blog records in public HTML, internal links, inquiry handling, analytics code and performance risks. The [crawl](crawl.csv) covers the 99 sitemap pages plus /home and /portfolio. Five archive pages and www were checked separately. HTML extraction used simple patterns. Links are unique relative anchor paths, size is text length, and placeholder flags can include hidden data. Visible copy was checked separately for all four services.

**Editorial readiness estimate: 51/100.** Technical 75, content 35, on-page 40, structured data 50, AI discovery 50 and images 60. These are judgment calls on implementation quality. The weighted result excludes the unmeasured performance category and is not a Google score or a ranking forecast. The checklist takes precedence.

No authenticated Search Console, GA4, CRM, backlink or field performance report was available for this review. Google ranking, index coverage, traffic, conversions, customer claims and lost revenue remain unverified. No live inquiry, booking, administrative edit, production change or deployment was made. Mobile layout and accessibility findings are source-based. Browser screenshots, Lighthouse and real-device tests remain unmeasured.
