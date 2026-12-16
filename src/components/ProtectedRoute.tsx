"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/store/hooks";
import { hasAnyRoleForArea, hasRoleForArea } from "@/lib/auth/roles";

type ProtectedRouteProps = {
  children: ReactNode;
  requiredRole?: string;
  requiredAnyRole?: readonly string[];
};

export function ProtectedRoute({
  children,
  requiredRole,
  requiredAnyRole,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { user, ready } = useAppSelector((state) => state.auth);
  const authorized = requiredRole
    ? hasRoleForArea(user?.roles, requiredRole)
    : requiredAnyRole?.length
      ? hasAnyRoleForArea(user?.roles, requiredAnyRole)
      : true;

  useEffect(() => {
    if (ready && !user) router.replace(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
    else if (ready && user && !authorized) window.location.replace("/api/logout?reason=unauthorized");
  }, [ready, user, authorized, requiredRole, requiredAnyRole, router]);

  if (!ready || !user) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Checking your session…</div>;
  if (!authorized) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Checking your access…</div>;
  return children;
}
