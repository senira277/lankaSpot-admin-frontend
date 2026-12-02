"use client";

import { signOut } from "next-auth/react";
import { clearCredentials } from "@/lib/store/authSlice";
import { useAppDispatch } from "@/lib/store/hooks";

export function SignOutButton({ className }: { className?: string }) {
  const dispatch = useAppDispatch();
  return <button onClick={() => { dispatch(clearCredentials()); void signOut({ redirectTo: "/sign-in" }); }} className={className ?? "mt-7 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"}>Sign out</button>;
}
