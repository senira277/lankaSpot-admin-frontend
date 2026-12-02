import { NextResponse } from "next/server";
import { auth } from "./auth";
import { ADMIN_ROLE, hasRoleForArea } from "./src/lib/auth/roles";

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  if (!request.auth) {
    const destination = new URL("/sign-in", request.url);
    destination.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(destination);
  }

  if (!hasRoleForArea(request.auth.user?.roles, ADMIN_ROLE)) {
    const destination = new URL("/unauthorized", request.url);
    destination.searchParams.set("requiredRole", ADMIN_ROLE);
    return NextResponse.redirect(destination);
  }
});

export const config = { matcher: ["/admin/:path*"] };
