import { publishedArticles } from "@/lib/server/blog";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/dbConnect";
import BlogModel from "@/models/Blog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_BLOG_LIMIT = 15;
const MAX_BLOG_LIMIT = 50;

function parsePositiveNumber(value: string | null, fallback: number) {
  const parsedValue = Number.parseInt(value || "", 10);

  if (!Number.isFinite(parsedValue) || parsedValue < 1) {
    return fallback;
  }

  return parsedValue;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedPage = parsePositiveNumber(searchParams.get("page"), 1);
    const limit = Math.min(
      MAX_BLOG_LIMIT,
      parsePositiveNumber(searchParams.get("limit"), DEFAULT_BLOG_LIMIT)
    );

    await connectToDatabase();

    const filters = await publishedArticles();
    const totalItems = await BlogModel.countDocuments(filters);
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(requestedPage, totalPages);
    const skip = (page - 1) * limit;

    const blogs = await BlogModel.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        items: blogs.map((blog) => ({
          ...blog,
          _id: blog._id.toString(),
        })),
        pagination: {
          page,
          limit,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/users/blogs error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load blog posts right now.",
      },
      { status: 500 }
    );
  }
}
