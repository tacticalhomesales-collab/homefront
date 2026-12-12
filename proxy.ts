import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuthorized } from "@/lib/adminAuth";

function adminChallenge() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="HomeFront Admin", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!adminAuthorized(request.headers.get("authorization"))) return adminChallenge();
    return NextResponse.next();
  }

  if (pathname === "/api/partner/leads" || pathname.startsWith("/api/partner/leads/")) {
    const token = request.cookies.get("hf_partner")?.value;
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/partner/leads", "/api/partner/leads/:path*"],
};
