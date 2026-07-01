import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Role-based route protection.
 *  - /donor/*     -> DONOR space (give goods/services, track impact)
 *  - /nonprofit/* -> NONPROFIT space (manage needs, confirm receipt, acknowledge)
 *  - /admin/*     -> ADMIN back-office (donations, purchase orders, reporting)
 * `secret` falls back to a demo value so protected routes work immediately
 * on a fresh deploy; set NEXTAUTH_SECRET in production. Must match auth.ts.
 */
function home(role?: string) {
  if (role === "DONOR") return "/donor";
  if (role === "NONPROFIT") return "/nonprofit";
  if (role === "ADMIN") return "/admin";
  return "/login";
}

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role as string | undefined;

    const space = pathname.startsWith("/donor")
      ? "DONOR"
      : pathname.startsWith("/nonprofit")
      ? "NONPROFIT"
      : pathname.startsWith("/admin")
      ? "ADMIN"
      : null;

    if (space && role && role !== space) {
      return NextResponse.redirect(new URL(home(role), req.url));
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: { authorized: ({ token }) => !!token },
    secret: process.env.NEXTAUTH_SECRET || "kindwell-inkind-demo-secret-change-me",
  }
);

export const config = {
  matcher: ["/donor/:path*", "/nonprofit/:path*", "/admin/:path*"],
};
