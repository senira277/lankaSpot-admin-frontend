"use client";

export function SignOutButton({ className }: { className?: string }) {
  return <button onClick={() => { window.location.assign("/api/logout"); }} className={className ?? "mt-7 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"}>Sign out</button>;
}
