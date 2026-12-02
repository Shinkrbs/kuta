import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromHeaders } from "@/lib/domain/services/auth.service";

const PUBLIC_PATHS = ["/", "/docs"];
const AUTH_PATHS = ["/auth/sign-in", "/auth/sign-up"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow Better Auth API routes and public pages without a DB lookup
  if (pathname.startsWith("/api/auth") || PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const session = await getSessionFromHeaders(request.headers);
  const hasActiveSession = Boolean(
    session && Date.now() < new Date(session.session.expiresAt).getTime(),
  );
  const isAuthPath = AUTH_PATHS.includes(pathname);

  if (!hasActiveSession && !isAuthPath) {
    const signInUrl = new URL("/auth/sign-in", request.url);
    signInUrl.searchParams.set("callbackURL", pathname + request.nextUrl.search);
    return NextResponse.redirect(signInUrl);
  }

  if (hasActiveSession && isAuthPath) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
