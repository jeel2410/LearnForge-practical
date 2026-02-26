import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOGIN_PATH = "/login";
const USER_PATH = "/user";
const INSTRUCTOR_PREFIX = "/instructor";
const STUDENT_PREFIX = "/student";
const JWT_COOKIE = "jwt_token";

type JwtPayload = { sub?: string; email?: string; role?: string } | null;

function decodeJwtPayload(token: string): JwtPayload {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(JWT_COOKIE)?.value;
  const isLoggedIn = !!token;
  const payload = token ? decodeJwtPayload(token) : null;
  const role = payload?.role ?? null;

  // Not logged in: only /login and / allowed; /user requires login
  if (!isLoggedIn) {
    if (pathname === LOGIN_PATH || pathname === "/") return NextResponse.next();
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Logged in: must not visit login page; root "/" goes to role-based home
  if (pathname === LOGIN_PATH || pathname === "/") {
    if (role === "instructor") return NextResponse.redirect(new URL(`${INSTRUCTOR_PREFIX}/courses`, request.url));
    if (role === "student") return NextResponse.redirect(new URL(`${STUDENT_PREFIX}/courses`, request.url));
    return NextResponse.next();
  }

  // Role-based route protection
  if (pathname.startsWith(INSTRUCTOR_PREFIX)) {
    if (role === "student") return NextResponse.redirect(new URL(`${STUDENT_PREFIX}/courses`, request.url));
  }

  if (pathname.startsWith(STUDENT_PREFIX)) {
    if (role === "instructor") return NextResponse.redirect(new URL(`${INSTRUCTOR_PREFIX}/courses`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/user",
    "/user/:path*",
    "/instructor/:path*",
    "/student/:path*",
  ],
};
