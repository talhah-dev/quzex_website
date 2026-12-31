import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth-session";
import { generateAndSaveBlogPost } from "@/lib/blog-generator";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = token && await verifyAdminSessionToken(token);
  const secret = process.env.CRON_SECRET;
  if ((!session || session.role !== "admin") && !(secret && request.headers.get("authorization") === `Bearer ${secret}`)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const result = await generateAndSaveBlogPost({
    topic: typeof body?.topic === "string" ? body.topic.trim().slice(0, 160) : undefined,
    publishImmediately: body?.publishImmediately === true,
  });
  return NextResponse.json(result, { status: result.success ? 200 : 503 });
}
