import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth/SignInForm";
import { LocalLoader } from "@/components/ui/Loader";

export const metadata: Metadata = { title: "Sign in to LankaSpot", description: "Access your LankaSpot account to manage saved properties and rental listings.", robots: { index: false, follow: false } };

export default function SignInPage() { return <main className="grid min-h-screen place-items-center bg-[#f7f8fa] px-4 py-10"><Suspense fallback={<LocalLoader className="min-h-48" />}><SignInForm/></Suspense></main>; }
