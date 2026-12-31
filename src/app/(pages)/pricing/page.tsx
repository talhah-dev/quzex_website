import Link from "next/link";
import Wrapper from "@/app/Wrapper";
import HeroSection from "@/components/common/HeroSection";
import { offers } from "@/lib/service-copy";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Website and App Development Costs in Pakistan",
  description: "Compare a business website, editable site, web portal and mobile app. See what changes the estimate and request a project quote from Quzex.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <Wrapper>
      <HeroSection heading="What will your website or app cost?"
        paragraph="We quote each project from its scope. Compare these examples, then tell us what you need for launch and what can wait."
        primaryButtonHref="/contact#quote" primaryButtonLabel="Request a written estimate"
        secondaryButtonHref="/work" secondaryButtonLabel="View projects" />
      <main className="bg-[#f7f9f2] px-6 py-16 text-[#0A211F]">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold">What changes the quote?</h2>
          <p className="my-6 max-w-3xl leading-7">Consider a five-page business site. If the owner supplies text and photos, the work covers layout, development and testing. Adding a booking calendar means checking availability, handling changes and sending confirmations. Those extra steps can cost more than adding five pages.</p>
          <div className="grid gap-5 md:grid-cols-2">
            {Object.entries(offers).map(([slug, offer]) => (
              <article key={slug} className="rounded-2xl border border-black/10 bg-white p-6">
                <h3 className="mb-3 text-xl font-semibold"><Link className="underline underline-offset-4" href={`/services/${slug}`}>{offer.title}</Link></h3>
                <p className="leading-7">{offer.longDescription.split("\n")[1]}</p>
              </article>
            ))}
          </div>
          <h2 className="mt-12 text-3xl font-semibold">Compare first-year costs</h2>
          <p className="my-5 max-w-3xl leading-7">Add the one-time design, development and migration fees to your annual domain, hosting, support and third-party subscriptions. Ask which revisions are included, who owns the accounts and what happens after launch. Tell us whether you prefer a quote in PKR or USD.</p>
          <Link className="inline-block rounded-full bg-[#0A211F] px-6 py-3 text-[#D8F782]" href="/contact#quote">Send your project brief</Link>
        </div>
      </main>
    </Wrapper>
  );
}
