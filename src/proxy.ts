import { NextResponse, type NextRequest } from "next/server";
import { isPublicPath, LOGIN_PATH, SESSION_COOKIE } from "@/lib/auth";
import { accesDeJeton } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (isPublicPath(pathname)) return NextResponse.next();

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }
    const url = new URL(LOGIN_PATH, request.nextUrl);
    const next = `${pathname}${search}`;
    if (next !== "/") url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/api/")) return NextResponse.next();

  const espaceAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const acces = await accesDeJeton(token);
  if (acces === "ADMIN" && !espaceAdmin) return NextResponse.redirect(new URL("/admin", request.nextUrl));
  if (acces === "MEMBRE" && espaceAdmin) return NextResponse.redirect(new URL("/", request.nextUrl));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/admin/|api/videos|.*\\..*).*)"],
};
