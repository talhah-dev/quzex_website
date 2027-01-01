export type BlogSortOption = "newest" | "oldest" | "most_viewed";

export const BLOG_SORT_OPTIONS: Array<{
  value: BlogSortOption;
  label: string;
}> = [
  { value: "newest", label: "Most Recent" },
  { value: "most_viewed", label: "Most Viewed" },
  { value: "oldest", label: "Oldest First" },
];

export function parseBlogSort(value?: string | null): BlogSortOption {
  if (value === "oldest" || value === "most_viewed" || value === "newest") {
    return value;
  }
  return "newest";
}

export function getBlogSortQuery(sort: BlogSortOption): Record<string, 1 | -1> {
  switch (sort) {
    case "most_viewed":
      return { views: -1, createdAt: -1 };
    case "oldest":
      return { createdAt: 1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

export function buildBlogUrl({
  page = 1,
  sort = "newest",
  category,
}: {
  page?: number;
  sort?: BlogSortOption;
  category?: string;
}) {
  const params = new URLSearchParams();
  if (sort && sort !== "newest") params.set("sort", sort);
  if (category && category !== "All") params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}
