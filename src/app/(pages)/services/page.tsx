import { buildBreadcrumbSchema, buildPageMetadata, stringifyJsonLd } from "@/lib/seo";
import Wrapper from "@/app/Wrapper";
import HeroSection from "@/components/common/HeroSection";
import CTA from "@/components/Global/CTA";
import ServicesListing from "@/components/Services/ServicesListing";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Web Development Services in Pakistan | Quzex",
  description:
    "Compare business websites, editable sites, full-stack platforms and mobile apps from Quzex in Pakistan. Review scope, delivery and pricing.",
  path: "/services",
  keywords: [
    "web development services Pakistan",
    "website development services Karachi",
    "website development services Lahore",
    "Next.js development services",
    "full stack web development Pakistan",
    "website redesign service",
    "AI integration services",
    "social media management Pakistan",
    "custom website development",
    "API integration services",
  ],
});

export default function ServicesPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  return (
    <Wrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(breadcrumbSchema) }}
      />
      <HeroSection
        heading="Web Development & Design Services"
        paragraph="Compare a business website, an editable site, a web platform and a mobile app. Choose the service that fits what your customers need to do."
        primaryButtonLabel="View Portfolio"
        primaryButtonHref="/work"
        secondaryButtonLabel="Contact Us"
        secondaryButtonHref="/contact"
      />
      <div className="bg-[#f7f9f2]">
        <ServicesListing />
        <CTA />
        <div className="py-4 md:py-10"></div>
      </div>
    </Wrapper>
  );
}
