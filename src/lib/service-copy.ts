import type { Service } from "@/types";

export const offers = {
  "static-html-website": {
    title: "Business Website Development",
    description: "Give customers a clear route from your services to an inquiry with a fast, mobile-friendly business website and a contact form.",
    overviewTitle: "A website for a business with a stable offer",
    longDescription: "A local service business might need a homepage, service pages, a gallery and a way to request an estimate. We plan the route from each page to the next action, then test the layout and form on phones and desktops.\nThis option works well when your information changes occasionally. If staff need to publish listings or change prices every week, ask about an editable website. Page count, copy preparation and the number of layouts affect the estimate.",
    highlights: ["Responsive page layouts", "Service and contact pages", "Page titles and search descriptions", "Enquiry form and launch checks"],
  },
  "dynamic-website-development": {
    title: "Dynamic Website Development",
    description: "Manage listings, articles and inquiries from an admin dashboard. Plan the editing tools, user roles and integrations your team needs.",
    overviewTitle: "Keep your website current without editing code",
    longDescription: "Consider a property agency where staff add listings and mark homes as rented. We map the fields, decide who can publish and show how each change appears on the public site.\nBring a sample record and a list of people who need access. Permissions, imports and third-party tools affect the quote. Ask for a walkthrough of the editing process before handover.",
    highlights: ["Editable content and media", "Publishing roles and access", "Database and form integration", "Dashboard handover"],
  },
  "full-stack-website-development": {
    title: "Full Stack Website Development",
    description: "Build a customer portal or booking platform with connected screens, a database and APIs. Get a quote for the first working version.",
    overviewTitle: "Connect a customer request to the work behind it",
    longDescription: "For a booking portal, a customer chooses a time, the system checks availability and staff see the reservation in a dashboard. We map that journey, including what happens if the slot has just been taken.\nStart with one workflow and the roles involved. Payments, data migration and integrations each need testing, so we scope them separately. A delivery estimate for an initial workflow does not cover a complete multi-role platform.",
    highlights: ["Customer and staff workflows", "Database and API design", "Sign-in and role permissions", "Testing and deployment planning"],
  },
  "app-development": {
    title: "App Development",
    description: "Plan a mobile app around one customer task. Compare the screens, backend connections and testing needed for a prototype or first release.",
    overviewTitle: "Choose what your first mobile release needs",
    longDescription: "For a delivery app, start with one useful task such as checking an order status. Map the screens, decide where the data comes from and plan what users see when the connection drops.\nTell us which devices your customers use and whether you need Android, iOS or both. We confirm platform coverage before quoting. Prototype timing excludes store review, production rollout and ongoing updates.",
    highlights: ["Screen flow and prototype scope", "Mobile interface design", "API and data requirements", "Device testing and release checklist"],
  },
};

export function isPreview(value = "") {
  return /a short service description will appear here|new service preview title|lorem ipsum/i.test(value);
}

export const staticPlans = [
  "One responsive landing page for a single service or campaign, with your content and source code.",
  "Five responsive pages for a business profile, services, work examples and a contact page, with source code.",
  "Eight responsive pages with room for separate service pages, project examples and customer information, with source code.",
];

export function serviceCopy<T extends Service>(service: T): T {
  const copy = Object.hasOwn(offers, service.slug) ? offers[service.slug as keyof typeof offers] : undefined;
  const legacy = isPreview(service.description) || /^(Most developers mainly|Most websites today need)/i.test(service.description);
  if (!copy) return service;
  return {
    ...service,
    ...(legacy ? copy : {}),
    pricingDescription: isPreview(service.pricingDescription) ? "Compare the number of pages, delivery time and included work." : service.pricingDescription,
    pricingPlans: (service.pricingPlans || []).map((plan, i) => ({
      ...plan,
      description: isPreview(plan.description) ? staticPlans[i] || plan.name : plan.description,
      features: plan.features?.map(feature => feature.replace(/^1 pages$/, "1 page")) || [],
    })),
    title: service.title === "Static Html Website" ? copy.title : service.title,
    overviewTitle: service.overviewTitle || copy.overviewTitle,
    longDescription: !service.longDescription || isPreview(service.longDescription) || legacy ? copy.longDescription : service.longDescription,
    highlights: legacy || !service.highlights?.length ? copy.highlights : service.highlights,
  };
}
