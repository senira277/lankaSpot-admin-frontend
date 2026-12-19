"use client";

import { clearBrowserSessionStorage } from "@/lib/auth/clearBrowserSessionStorage";

export function SignOutButton({ className }: { className?: string }) {
  return (
    <button
      onClick={() => {
        clearBrowserSessionStorage();
        window.location.replace("/api/logout");
      }}
      className={className ?? "mt-7 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"}
    >
      Sign out
    </button>
  );
}
