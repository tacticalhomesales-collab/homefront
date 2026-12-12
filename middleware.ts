import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminCookieMatches, adminSecret } from "@/lib/adminGate";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname !== "/admin" && !pathname.startsWith("/admin/")) return NextResponse.next();
  if (!adminSecret()) return new NextResponse("Not found", { status: 404 });
  if (pathname === "/admin/login") return NextResponse.next();
  const secret = adminSecret();
  const ok = secret ? await adminCookieMatches(secret, request.cookies.get(ADMIN_COOKIE)?.value) : false;
  if (!ok) return NextResponse.redirect(new URL("/admin/login", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
