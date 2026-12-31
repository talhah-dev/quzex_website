import groups from "@/lib/blog-consolidation.json";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth-session";
import {
  generate404Markdown,
  generateBlogMarkdown,
  generateContactMarkdown,
  generateDeveloperMarkdown,
  generateHomeMarkdown,
  generateServicesMarkdown,
  generateWorkMarkdown,
} from "@/lib/markdown-helpers";

const priorArticles = new Set(Object.values(groups).flat());

export async function proxy(request: NextRequest) {
  const incomingHost = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase().split(":")[0];
  const isWwwDomain = incomingHost === "www.quzex.co";

  if (isWwwDomain) {
    const canonicalTargetUrl = new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, "https://quzex.co");
    return NextResponse.redirect(canonicalTargetUrl, 308);
  }

  const { pathname } = request.nextUrl;
  if (pathname === "/home" || pathname === "/portfolio") {
    const destination = request.nextUrl.clone();
    destination.pathname = pathname === "/home" ? "/" : "/work";
    return NextResponse.redirect(destination, 308);
  }

  if (pathname.startsWith("/blog/") && priorArticles.has(pathname.slice(6))) {
    const { articleRedirects } = await import("@/lib/server/blog");
    const primary = (await articleRedirects()).get(pathname.slice(6));
    if (primary) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/blog/" + primary;
      return NextResponse.redirect(destination, 308);
    }
  }

  const acceptHeader = request.headers.get("accept") ?? "";

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = token ? await verifyAdminSessionToken(token) : null;
  const isLoginPage = pathname === "/login";
  const isProtectedPage = pathname.startsWith("/dashboard") || pathname === "/signup";

  if (isProtectedPage && !session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPage && session) {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  const publicAuth = ["/api/admin/auth/login", "/api/admin/auth/logout"];
  const isGenerator = pathname === "/api/admin/blogs/generate";
  if (pathname.startsWith("/api/admin/") && !publicAuth.includes(pathname) && !isGenerator && session?.role !== "admin") {
    return NextResponse.json({ success: false, message: "Admin sign-in required." }, { status: 401 });
  }

  if (pathname.startsWith("/api/")) {
    if (pathname.startsWith("/api/v1/")) {
      const v1SubPath = pathname.replace("/api/v1/", "");
      const rewrittenUrl = new URL(`/api/users/${v1SubPath}`, request.url);
      rewrittenUrl.search = request.nextUrl.search;

      const rewriteRes = NextResponse.rewrite(rewrittenUrl);
      rewriteRes.headers.set("X-API-Version", "1.0.0");
      rewriteRes.headers.set("Vary", "Accept, Accept-Encoding");
      return rewriteRes;
    }

    const apiResponse = NextResponse.next();
    apiResponse.headers.set("X-API-Version", "1.0.0");
    apiResponse.headers.set("Vary", "Accept, Accept-Encoding");
    return apiResponse;
  }

  const isLlmFile = pathname === "/llms.txt" || pathname === "/llms-full.txt";

  if (
    !isLlmFile &&
    (pathname.startsWith("/_next") || pathname.includes("."))
  ) {
    return NextResponse.next();
  }

  const isMarkdownRequested = acceptHeader.includes("text/markdown");

  const validPages: Record<string, () => string> = {
    "/": generateHomeMarkdown,
    "/services": generateServicesMarkdown,
    "/work": generateWorkMarkdown,
    "/blog": generateBlogMarkdown,
    "/contact": generateContactMarkdown,
    "/developer": generateDeveloperMarkdown,
  };

  if (isMarkdownRequested) {
    if (/^\/(about|reviews|privacy-policy|terms-of-service|brand-assets|pricing|blog\/.+|services\/.+|work\/.+)$/.test(pathname)) {
      return NextResponse.next();
    }
    if (Object.hasOwn(validPages, pathname)) {
      const getMarkdown = validPages[pathname];
      return new NextResponse(getMarkdown(), {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Vary": "Accept, Accept-Encoding",
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      });
    }

    return new NextResponse(generate404Markdown(), {
      status: 404,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Vary": "Accept, Accept-Encoding",
        "Cache-Control": "no-store",
      },
    });
  }

  const response = NextResponse.next();
  const existingVary = response.headers.get("Vary");

  if (!existingVary) {
    response.headers.set("Vary", "Accept, Accept-Encoding");
  } else if (!existingVary.includes("Accept")) {
    response.headers.set("Vary", `Accept, ${existingVary}`);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)",
  ],
};
