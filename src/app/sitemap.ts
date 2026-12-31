import type { MetadataRoute } from "next";
import { publishedArticles } from "@/lib/server/blog";
import { projects } from "@/lib/projects";
import BlogModel from "@/models/Blog";
import ServiceModel from "@/models/Service";
import PortfolioCardModel from "@/models/PortfolioCard";
import { SITE_CONFIG } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const filter = await publishedArticles();
  const [blogs, services, work] = await Promise.all([
    BlogModel.find(filter).select("slug updatedAt createdAt").lean(),
    ServiceModel.find({ isActive: true, showOnServicesPage: true }).select("slug updatedAt createdAt").lean(),
    PortfolioCardModel.distinct("title", { isActive: true, title: { $in: projects.map(p => p.title) } }),
  ]);
  const paths = ["", "about", "services", "pricing", "work", "contact", "reviews", "blog", "developer", "privacy-policy", "terms-of-service", "brand-assets"];
  const root = SITE_CONFIG.siteUrl + "/";
  return [
    ...paths.map(path => ({ url: root + path })),
    ...projects.filter(p => work.includes(p.title)).map(p => ({ url: root + "work/" + p.slug })),
    ...blogs.map(post => ({ url: root + "blog/" + post.slug, lastModified: post.updatedAt || post.createdAt })),
    ...services.map(service => ({ url: root + "services/" + service.slug, lastModified: service.updatedAt || service.createdAt })),
  ];
}
