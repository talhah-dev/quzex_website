import { cache } from "react";
import groups from "@/lib/blog-consolidation.json";
import BlogModel from "@/models/Blog";
import connectToDatabase from "@/lib/dbConnect";

export const articleRedirects = cache(async () => {
  await connectToDatabase();
  const live = await BlogModel.distinct("slug", { isActive: true, slug: { $in: Object.keys(groups) } });
  const redirects = new Map<string, string>();
  for (const [primary, aliases] of Object.entries(groups)) {
    if (live.includes(primary)) {
      for (const alias of aliases) redirects.set(alias, primary);
    }
  }
  return redirects;
});

export async function publishedArticles() {
  const redirects = await articleRedirects();
  return { isActive: true, slug: { $nin: [...redirects.keys()] } };
}
