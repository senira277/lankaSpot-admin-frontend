import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

type LogoutToken = { id_token?: string };

function clearSessionCookies(request: NextRequest, response: NextResponse) {
  const authCookieNames = request.cookies
    .getAll()
    .map(({ name }) => name)
    .filter((name) => /^(?:__Secure-|__Host-)?(?:authjs|next-auth)\./.test(name));

  for (const name of authCookieNames) {
    response.cookies.set(name, "", {
      expires: new Date(0),
      maxAge: 0,
      path: "/",
      secure: name.startsWith("__Secure-") || name.startsWith("__Host-"),
    });
  }
  return response;
}

export async function GET(request: NextRequest) {
  const token = (await getToken({
    req: request,
    secret: process.env.ADMIN_AUTH_SECRET,
  })) as LogoutToken | null;

  const completeUrl = new URL("/sign-out-complete", request.url);
  const reason = request.nextUrl.searchParams.get("reason") === "unauthorized" ? "unauthorized" : null;
  const idToken = token?.id_token;
  if (!idToken) {
    if (reason) completeUrl.searchParams.set("state", reason);
    return clearSessionCookies(request, NextResponse.redirect(completeUrl));
  }

  const issuer = [
    process.env.ADMIN_AUTH_KEYCLOAK_ISSUER,
    process.env.AUTH_KEYCLOAK_ISSUER,
    `${process.env.ADMIN_AUTH_KEYCLOAK_HOST ?? ""}${process.env.ADMIN_AUTH_KEYCLOAK_PARAMS ?? ""}`,
  ].find((value) => Boolean(value?.trim()))?.replace(/\/+$/, "") ?? "";
  if (!issuer) {
    console.error("Keycloak logout skipped: issuer is not configured.");
    if (reason) completeUrl.searchParams.set("state", reason);
    return clearSessionCookies(request, NextResponse.redirect(completeUrl));
  }

  let logoutUrl: URL;
  try {
    logoutUrl = new URL(`${issuer}/protocol/openid-connect/logout`);
  } catch {
    console.error("Keycloak logout skipped: configured issuer is not an absolute URL.");
    if (reason) completeUrl.searchParams.set("state", reason);
    return clearSessionCookies(request, NextResponse.redirect(completeUrl));
  }
  logoutUrl.searchParams.set("id_token_hint", idToken);
  logoutUrl.searchParams.set("post_logout_redirect_uri", completeUrl.toString());
  if (reason) logoutUrl.searchParams.set("state", reason);
  const clientId = process.env.ADMIN_AUTH_KEYCLOAK_ID ?? process.env.AUTH_KEYCLOAK_ID;
  if (clientId) {
    logoutUrl.searchParams.set("client_id", clientId);
  }

  return clearSessionCookies(request, NextResponse.redirect(logoutUrl));
}
