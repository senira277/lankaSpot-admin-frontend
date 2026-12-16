import { Suspense } from "react";
import { SignOutComplete } from "@/components/auth/SignOutComplete";

export default function SignOutCompletePage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center text-sm text-slate-500">Signing you out…</main>}><SignOutComplete /></Suspense>;
}
