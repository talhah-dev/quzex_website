import { NextResponse } from "next/server";
import { generateAndSaveBlogPost } from "@/lib/blog-generator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const result = await generateAndSaveBlogPost({ scheduled: true, publishImmediately: process.env.BLOG_MODE !== "draft" });
  return NextResponse.json(result, { status: result.success ? 200 : 503 });
}

export const POST = GET;
