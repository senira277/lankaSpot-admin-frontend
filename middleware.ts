import { NextResponse } from "next/server";
import { auth } from "./auth";
import {
  ADMIN_ROLE,
  REVIEWER_ROLE,
  hasAnyRoleForArea,
  hasRoleForArea,
} from "./src/lib/auth/roles";

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const isSharedSearch = pathname === "/advertisement-search" ||
    pathname.startsWith("/advertisement-search/");
  const requiredRole = pathname === "/reviewer" || pathname.startsWith("/reviewer/")
    ? REVIEWER_ROLE
    : isSharedSearch
      ? null
      : ADMIN_ROLE;
  if (!request.auth) {
    const destination = new URL("/sign-in", request.url);
    destination.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(destination);
  }

  const roles = request.auth.user?.roles;
  const authorized = isSharedSearch
    ? hasAnyRoleForArea(roles, [ADMIN_ROLE, REVIEWER_ROLE])
    : hasRoleForArea(roles, requiredRole ?? ADMIN_ROLE);

  if (!authorized) {
    const destination = new URL("/unauthorized", request.url);
    if (requiredRole) destination.searchParams.set("requiredRole", requiredRole);
    return NextResponse.redirect(destination);
  }
});

export const config = {
  matcher: ["/admin/:path*", "/reviewer/:path*", "/advertisement-search/:path*"],
};
