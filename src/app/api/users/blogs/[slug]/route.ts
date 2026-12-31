import { articleRedirects } from "@/lib/server/blog";
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/dbConnect";
import BlogModel from "@/models/Blog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;

    await connectToDatabase();

    const primary = (await articleRedirects()).get(slug);
    if (primary) return NextResponse.redirect(new URL(encodeURIComponent(primary), _request.url), 308);
    const blog = await BlogModel.findOneAndUpdate(
      { slug, isActive: true },
      { $inc: { views: 1 } },
      { returnDocument: "after", timestamps: false }
    ).lean();

    if (!blog) {
      return NextResponse.json(
        {
          success: false,
          message: "Blog post not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...blog,
        _id: blog._id.toString(),
      },
    });
  } catch (error) {
    console.error("GET /api/users/blogs/[slug] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load blog post right now.",
      },
      { status: 500 }
    );
  }
}
