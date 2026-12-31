# Quzex implementation and release notes

31 December 2026 · [Original audit](FULL-AUDIT-REPORT.md) · [90-day measurement plan](ACTION-PLAN.md)

## Live changes

- The existing full-stack and app service records now have a customer-focused summary, scope and deliverables. The static website pricing introduction and three plan descriptions now match the existing page counts. Package prices were preserved. The active record check found zero remaining preview descriptions.
- The [first Shopify guide](https://quzex.co/blog/shopify-bin-level-inventory-tracking-for-pickup-orders) is published and links to the [December 18 Shopify announcement](https://shopify.dev/changelog/posts/record-inventory-counts-and-track-stock-by-bin). The public page served the new article and source link. The [article copy](shopify-inventory.html) is included for reference.
- Nothing in the deployment configuration was changed remotely. Until the new code is released, the current production pages and scheduled function still use the old templates and generator. The database changes survive a code rollback.

## Changes in the project

| Area | Release behavior |
|---|---|
| Navigation | Public work links use /work. Old /portfolio and /home paths permanently redirect and retain query strings. Pricing links lead to a budget guide. |
| Sales | The quote form accepts name, email and message. The service defaults to “Help me choose” and can be preselected. Phone is optional. A matching request UUID prevents duplicate records during retries. |
| Follow-up | An open dashboard polls for inquiries and shows an unread count. It supports reviewed, qualified, quoted, won and lost stages, currency, value, and loss reason. No email or WhatsApp notification was sent or configured. |
| Analytics | Successful form saves and confirmed Calendly messages are separate from communication clicks. The dashboard conversion count uses form and booking events. Browser session entry data is a simple attribution aid. Check for duplicate prospects across channels. |
| Offers | Four service pages describe business decisions, timelines and project scope. Existing plan prices are shown in USD where supplied. Check that the packages and time estimates are still commercially current. The pricing guide uses examples without inventing fees. |
| Evidence | Three case studies explain publicly visible demo features. They contain no invented client quotes or revenue uplift. Removing an associated project or changing its title will require updating the entry in src/lib/projects.ts. |
| Discovery | Corrected title branding, archive canonicals, structured data and crawler summaries. The sitemap reads active content at request time. Database failures no longer produce a successful static-only sitemap. |
| Performance | The homepage limits data, uses managed logos, defers video playback, and avoids the animated background on small screens and for reduced motion. Project cards render on the server. Pagination wraps on narrow screens. |
| Admin | Admin data routes require sign-in. A configured secret replaces the old hardcoded session fallback. Existing sessions may need a fresh login. The publishing endpoints no longer accept secrets in URLs. |

## Blog archive

The initial 84 articles had 84 different bodies, 19 article titles and 28 HTML title strings. The [redirect map](redirects.csv) groups them into eight recurring search intents. Primary URLs favor existing Google organic landing sessions and then recorded article views. The counters can include automated requests. Search Console queries and external backlink data were unavailable.

The new build redirects 76 legacy article URLs and excludes those aliases from the archive and sitemap while their primary is active. It preserves the original documents in the admin database. This groups overlapping topics by intent. It does not merge every paragraph of every article. The mapping applies only to the reviewed slugs. New articles stay independent. Check the list before release, especially any link with known client value. Remove an alias from src/lib/blog-consolidation.json to keep it independent. Check for cached permanent redirects when changing the map.

## Daily publication

Vercel's existing schedule is 00:00 UTC daily, approximately 05:00 in Pakistan. The authenticated scheduled endpoint runs once per day after deployment. No second scheduler is required. It checks Shopify, web.dev, Chrome, Next.js, Android and Google Search Central feeds for recent items. Hacker News discussion matches can increase priority. These signals are not measurements of Google search volume.

Candidates must relate to an active service. The publisher filters recently covered topics and requires source material. Gemini drafts an article and a separate model call reviews it against the source. The code validates the result, escapes text, attaches a source and links to a relevant service. Unique indexes protect the scheduled day, source URL, generated title and slug. If the sources or checks fail, the job may skip publishing. AI review can miss errors. Inspect automated posts in the dashboard, especially time-sensitive recommendations. Google's [generative content guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) emphasizes useful original material.

- Keep MONGODB_URI, GEMINI_API_KEY and CRON_SECRET in the production environment. Configure a separate strong AUTH_SECRET for dashboard sessions. The existing cron secret is a fallback if AUTH_SECRET is absent. Keep server credentials out of client variables.
- GEMINI_MODEL optionally overrides gemini-3.5-flash-lite. BLOG_MODE=draft saves future scheduled posts for manual review. The default scheduled mode is automatic publishing. The manual dashboard button explicitly requests immediate publication.
- npm run blog:preview reads the local .env, retrieves evidence and may consume model quota. It does not save a post. The preview was tested with live sources and Gemini. The production scheduled endpoint has not been triggered from this review.
- Check Vercel logs after the first scheduled run. Verify one article or an explained skip. A 401 indicates an authorization issue. A 503 warrants checking feed availability, model access and the database. Check the new article in /blog and /sitemap.xml.

## Verification

The production build, TypeScript, lint on changed files, six SEO tests and 28 existing endpoint checks passed. A temporary MongoDB instance and Chrome were used for the integration tests. A mobile inquiry with no phone returned 201 and fired one local generate_lead event. A duplicate API retry produced one stored record. The service selector preserved App Development. Unauthenticated admin inquiry and cron calls returned 401. A repeated scheduled day skipped generation. All 76 test redirects returned 308 and matched sitemap exclusions. A portfolio with 145 sample projects had no horizontal overflow at widths of 320 or 390 pixels. No real inquiry or meeting was created.

The [live lab sample](live-lab.csv) predates deployment. It covers five routes in desktop Chrome at two viewport widths. A single device, shared cache, short observation window and disabled analytics limit comparisons. Mobile homepage LCP was 5.93 s in one run and 2.00 s on a repeat. The work page overflowed by 28 px before the code fix. These are lab observations. Real-user LCP, INP and CLS remain unverified.

## After release

1. Verify the production domain, site URL, secrets, analytics ID and scheduled function. Inspect /work, /pricing, a project, a service, an old article and the sitemap. Verify the public prices and email address.
2. The Google service account returned 403 accessNotConfigured for Search Console. Enable the Search Console API for the Google project and provide access to the verified domain property. Review index status, submit the sitemap and inspect affected URLs. No indexing request was submitted.
3. Check GA4 DebugView and configure generate_lead and booking_confirmed as key events if appropriate. Confirm the embedded calendar reports a real booking. Check consent and analytics settings for your customers. No real Calendly booking or end-to-end GA4 ingestion was tested.
4. The [90-day GA4 baseline](organic-baseline.csv) includes 30 Google organic sessions on the matched public landing paths, including 9 each on home and work. No key events appeared in that extract. This does not establish zero inquiries. Keep this business data private when sharing code.
5. Compare combined clicks, qualified inquiries and won revenue for each topic and service after four and eight weeks. Client outreach, endorsements, external links and Google Business Profile verification remain separate owner actions. No one was contacted.
