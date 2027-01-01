"use client";

import { useRouter } from "next/navigation";
import { ArrowUpDown, ChevronDown, Clock, Eye, Filter, History, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BLOG_SORT_OPTIONS,
  buildBlogUrl,
  type BlogSortOption,
} from "@/lib/blog-filters";
import { cn } from "@/lib/utils";

type BlogFilterBarProps = {
  sort: BlogSortOption;
  category: string;
  categories: string[];
  totalItems: number;
};

const SORT_ICONS: Record<BlogSortOption, typeof Clock> = {
  newest: Clock,
  most_viewed: Eye,
  oldest: History,
};

export default function BlogFilterBar({
  sort,
  category,
  categories,
  totalItems,
}: BlogFilterBarProps) {
  const router = useRouter();
  const activeSortLabel =
    BLOG_SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Most Recent";
  const activeCategory = category || "All";
  const activeCategoryLabel = activeCategory !== "All" ? activeCategory : "All Categories";
  const hasActiveFilters = sort !== "newest" || activeCategory !== "All";

  function handleSortChange(nextSort: BlogSortOption) {
    router.push(buildBlogUrl({ page: 1, sort: nextSort, category: activeCategory }));
  }

  function handleCategoryChange(nextCategory: string) {
    router.push(buildBlogUrl({ page: 1, sort, category: nextCategory }));
  }

  function handleReset() {
    router.push("/blog");
  }

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-[#0A211F]/65">
        {totalItems} {totalItems === 1 ? "article" : "articles"}
        {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
      </p>

      <div className="flex flex-wrap items-center gap-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="gap-2 rounded-xl border-[#0A211F]/12 bg-white text-[#0A211F] hover:bg-[#EDF6E8]"
            >
              <ArrowUpDown className="size-4 text-[#0A211F]/60" />
              <span>{activeSortLabel}</span>
              <ChevronDown className="size-4 text-[#0A211F]/50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 rounded-xl border-[#0A211F]/10 bg-white text-[#0A211F]"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs font-medium text-[#0A211F]/55">
                Sort articles
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {BLOG_SORT_OPTIONS.map((option) => {
                const Icon = SORT_ICONS[option.value];
                const isActive = option.value === sort;
                return (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => handleSortChange(option.value)}
                    className={cn(
                      "cursor-pointer gap-2 focus:bg-[#EDF6E8] focus:text-[#0A211F]",
                      isActive && "bg-[#EDF6E8] font-medium text-[#0A211F]"
                    )}
                  >
                    <Icon className="size-4 text-[#0A211F]/60" />
                    <span>{option.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {categories.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="gap-2 rounded-xl border-[#0A211F]/12 bg-white text-[#0A211F] hover:bg-[#EDF6E8]"
              >
                <Filter className="size-4 text-[#0A211F]/60" />
                <span>{activeCategoryLabel}</span>
                <ChevronDown className="size-4 text-[#0A211F]/50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-52 rounded-xl border-[#0A211F]/10 bg-white text-[#0A211F]"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-[#0A211F]/55">
                  Filter by category
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleCategoryChange("All")}
                  className={cn(
                    "cursor-pointer focus:bg-[#EDF6E8] focus:text-[#0A211F]",
                    activeCategory === "All" && "bg-[#EDF6E8] font-medium text-[#0A211F]"
                  )}
                >
                  All Categories
                </DropdownMenuItem>
                {categories.map((item) => (
                  <DropdownMenuItem
                    key={item}
                    onClick={() => handleCategoryChange(item)}
                    className={cn(
                      "cursor-pointer focus:bg-[#EDF6E8] focus:text-[#0A211F]",
                      activeCategory === item && "bg-[#EDF6E8] font-medium text-[#0A211F]"
                    )}
                  >
                    {item}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className="gap-1.5 rounded-xl text-sm text-[#0A211F]/70 hover:bg-[#EDF6E8] hover:text-[#0A211F]"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </Button>
        )}
      </div>
    </div>
  );
}
