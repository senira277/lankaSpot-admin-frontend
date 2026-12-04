import { auth } from "../../../../auth";
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_ROLE, REVIEWER_ROLE, hasRoleForArea } from "@/lib/auth/roles";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const backendPath = path[0] === "api" ? path.slice(1) : path;
  const isAdminRequest = backendPath[0] === "admin";
  const isReviewerRequest = backendPath[0] === "reviewer";
  const isOpenRetrievalRequest = backendPath[0] === "open-retrievals";

  if (!isAdminRequest && !isReviewerRequest && !isOpenRetrievalRequest) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (isOpenRetrievalRequest && request.method !== "GET") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  if (isAdminRequest || isReviewerRequest) {
    const session = await auth();
    const requiredRole = isReviewerRequest ? REVIEWER_ROLE : ADMIN_ROLE;
    if (!hasRoleForArea(session?.user?.roles, requiredRole)) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: isReviewerRequest
            ? "The REVIEWER role is required."
            : "The ADMIN or SUPER_ADMIN role is required.",
        },
        { status: 403 },
      );
    }
  }

  const backendRoot = process.env.BACKEND_API_URL;
  if (!backendRoot) {
    return NextResponse.json(
      { error: "Backend API is not configured. Set BACKEND_API_URL." },
      { status: 503 },
    );
  }

  const backendBase = `${backendRoot}${process.env.BACKEND_API_PARAMS ?? ""}`.replace(/\/+$/, "");
  let target: URL;
  try {
    target = new URL(
      `${backendBase}/api/v1/${backendPath.map((segment) => encodeURIComponent(segment)).join("/")}`,
    );
  } catch {
    return NextResponse.json(
      { error: "Backend API configuration is invalid." },
      { status: 503 },
    );
  }
  request.nextUrl.searchParams.forEach((value, key) => target.searchParams.append(key, value));

  const headers = new Headers();
  const inboundCookie = request.headers.get("cookie");
  if (inboundCookie) headers.set("cookie", inboundCookie);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  if (isAdminRequest || isReviewerRequest) {
    const token = await getToken({ req: request, secret: process.env.ADMIN_AUTH_SECRET });
    const accessToken = token?.access_token;
    if (typeof accessToken !== "string" || !accessToken) {
      return NextResponse.json(
        { error: "The authenticated Keycloak access token is unavailable. Sign in again." },
        { status: 401 },
      );
    }
    headers.set("authorization", `Bearer ${accessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Protected backend proxy request failed:", error);
    return NextResponse.json(
      { error: "The backend API could not be reached." },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const responseType = response.headers.get("content-type");
  if (responseType) responseHeaders.set("content-type", responseType);
  if (typeof response.headers.getSetCookie === "function") {
    for (const cookie of response.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", cookie);
    }
  } else {
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) responseHeaders.set("set-cookie", setCookie);
  }

  return new NextResponse(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
