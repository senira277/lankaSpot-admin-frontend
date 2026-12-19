"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { clearBrowserSessionStorage } from "@/lib/auth/clearBrowserSessionStorage";
import { clearCredentials } from "@/lib/store/authSlice";
import { useAppDispatch } from "@/lib/store/hooks";

export function SignOutComplete() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("state") === "unauthorized" ? "unauthorized" : null;

  useEffect(() => {
    clearBrowserSessionStorage();
    dispatch(clearCredentials());
    const destination = reason ? `/sign-in?reason=${reason}` : "/sign-in";
    void signOut({ redirect: false }).finally(() => router.replace(destination));
  }, [dispatch, reason, router]);

  return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Signing you out…</main>;
}
