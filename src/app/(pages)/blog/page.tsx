import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Eye, FileText } from "lucide-react";
import Wrapper from "@/app/Wrapper";
import BlogFilterBar from "@/components/Blog/BlogFilterBar";
import BlogPagination from "@/components/Blog/BlogPagination";
import HeroSection from "@/components/common/HeroSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getBlogSortQuery,
  parseBlogSort,
  type BlogSortOption,
} from "@/lib/blog-filters";
import connectToDatabase from "@/lib/dbConnect";
import { publishedArticles } from "@/lib/server/blog";
import BlogModel from "@/models/Blog";
import type { BlogRecord } from "@/types";
import { buildBreadcrumbSchema, buildPageMetadata, stringifyJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

function formatViews(views?: number) {
  const count = views ?? 0;
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return count.toLocaleString();
}

function formatPublishedDate(date?: Date | string) {
  if (!date) return null;
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function generateMetadata({ searchParams }: BlogPageProps) {
  const page = parsePositivePage((await searchParams).page);
  return buildPageMetadata({
    title: "Web Development Guides" + (page > 1 ? " - Page " + page : ""),
    description:
      "Practical guides for business owners comparing website designs, app development, performance and search visibility.",
    path: page > 1 ? "/blog?page=" + page : "/blog",
  });
}

const BLOGS_PER_PAGE = 15;

type BlogPageProps = {
  searchParams: Promise<{
    page?: string;
    sort?: string;
    category?: string;
  }>;
};

function parsePositivePage(value?: string) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

async function getPublicBlogs({
  requestedPage,
  sort,
  category,
}: {
  requestedPage: number;
  sort: BlogSortOption;
  category: string;
}): Promise<{
  posts: BlogRecord[];
  categories: string[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
}> {
  await connectToDatabase();
  const baseFilters = await publishedArticles();
  const filters: Record<string, unknown> = { ...baseFilters };

  if (category && category !== "All") {
    filters.category = category;
  }

  const [totalItems, rawCategories] = await Promise.all([
    BlogModel.countDocuments(filters),
    BlogModel.distinct("category", baseFilters),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / BLOGS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * BLOGS_PER_PAGE;

  const blogs = await BlogModel.find(filters)
    .select("-content")
    .sort(getBlogSortQuery(sort))
    .skip(skip)
    .limit(BLOGS_PER_PAGE)
    .lean();

  const categories = rawCategories
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .sort((a, b) => a.localeCompare(b));

  return {
    posts: blogs.map((blog) => ({
      ...blog,
      _id: blog._id.toString(),
    })) as BlogRecord[],
    categories,
    totalItems,
    currentPage,
    totalPages,
  };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedSearchParams = await searchParams;
  const requestedPage = parsePositivePage(resolvedSearchParams.page);
  const sort = parseBlogSort(resolvedSearchParams.sort);
  const category = resolvedSearchParams.category?.trim() || "All";

  const { posts, categories, totalItems, currentPage, totalPages } = await getPublicBlogs({
    requestedPage,
    sort,
    category,
  });

  if (requestedPage > totalPages) notFound();

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <Wrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(breadcrumbSchema) }}
      />
      <HeroSection
        heading="Web Development Blog & Insights"
        paragraph="Insights about website planning, design decisions, development process, and the practical things that help businesses build better websites."
        primaryButtonLabel="Contact Us"
        primaryButtonHref="/contact"
        secondaryButtonLabel="View Services"
        secondaryButtonHref="/services"
      />

      <section className="bg-[#f7f9f2] px-4 py-16 md:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <BlogFilterBar
            sort={sort}
            category={category}
            categories={categories}
            totalItems={totalItems}
          />

          {posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#0A211F]/12 bg-white py-24 text-center">
              <div className="inline-flex rounded-2xl bg-[#EDF6E8] p-5">
                <FileText className="size-8 text-[#0A211F]/40" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold text-[#0A211F]">
                  {category !== "All" ? "No blog posts in this category" : "No blog posts yet"}
                </p>
                <p className="max-w-sm text-sm leading-relaxed text-[#0A211F]/58">
                  {category !== "All"
                    ? "Try selecting another category or resetting the filters to view all articles."
                    : "We’re working on new content. Check back soon or reach out to us in the meantime."}
                </p>
              </div>
              <Button
                asChild
                className="mt-2 rounded-xl bg-[#0A211F] px-6 text-[#E9F3E6] hover:bg-[#143531]"
              >
                <Link href={category !== "All" ? "/blog" : "/contact"}>
                  {category !== "All" ? "View All Posts" : "Contact Us"}
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {posts.map((post) => (
                  <article
                    key={post._id}
                    className="overflow-hidden rounded-2xl border border-[#0A211F]/10 bg-white shadow-[0_18px_45px_-35px_rgba(10,33,31,0.28)]"
                  >
                    <div className="relative aspect-[16/9]">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>

                    <div className="space-y-4 p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className="rounded-full border-[#0A211F]/12 bg-[#EDF6E8] px-3 py-1 text-xs font-medium text-[#0A211F]"
                        >
                          {post.category}
                        </Badge>

                        <div className="flex items-center gap-3 text-xs font-medium text-[#0A211F]/55">
                          <div
                            className="flex items-center gap-1.5"
                            title={`${(post.views ?? 0).toLocaleString()} views`}
                          >
                            <Eye className="size-3.5 text-[#0A211F]/45" />
                            <span>{formatViews(post.views)}</span>
                          </div>

                          {post.createdAt && (
                            <div className="flex items-center gap-1.5">
                              <Calendar className="size-3.5 text-[#0A211F]/45" />
                              <span>{formatPublishedDate(post.createdAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h2 className="line-clamp-2 text-xl sm:text-2xl font-semibold leading-snug text-[#0A211F]">
                          {post.title}
                        </h2>
                        <p className="line-clamp-2 text-sm leading-relaxed text-[#0A211F]/68">
                          {post.excerpt}
                        </p>
                      </div>

                      <Button
                        asChild
                        variant="outline"
                        className="rounded-xl border-[#0A211F]/12 text-[#0A211F] hover:bg-[#EDF6E8]"
                      >
                        <Link href={`/blog/${post.slug}`}>Read Post</Link>
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              <BlogPagination
                currentPage={currentPage}
                totalPages={totalPages}
                sort={sort}
                category={category}
              />

              <div className="mt-10 flex justify-center">
                <Button
                  asChild
                  className="rounded-xl bg-[#0A211F] px-6 text-[#E9F3E6] hover:bg-[#143531]"
                >
                  <Link href="/contact">Need a website instead?</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </section>
    </Wrapper>
  );
}
