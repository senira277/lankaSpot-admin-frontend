import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth/SignInForm";
import { LocalLoader } from "@/components/ui/Loader";

export const metadata: Metadata = { title: "Sign in to LankaSpot", description: "Access your LankaSpot account to manage saved properties and rental listings.", robots: { index: false, follow: false } };

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#f7f8fa] px-4 py-10">
      <div className="flex items-center gap-3" aria-label="LankaSpot">
        <Image
          src="/assets/lankaspot-logo.png"
          alt="LankaSpot logo"
          width={60}
          height={60}
          className="size-15 rounded-xl object-contain"
          priority
        />
        <strong className="text-lg">
          lankaspot<span className="text-[#fe6b00]">.lk</span>
        </strong>
      </div>
      <Suspense fallback={<LocalLoader className="min-h-48" />}>
        <SignInForm />
      </Suspense>
    </main>
  );
}
