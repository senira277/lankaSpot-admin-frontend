import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Access unavailable", description: "Your account does not have access to this LankaSpot area.", robots: { index: false, follow: false } };

type UnauthorizedPageProps = {
  searchParams: Promise<{ requiredRole?: string }>;
};

export default async function UnauthorizedPage({ searchParams }: UnauthorizedPageProps) {
  const { requiredRole } = await searchParams;
  const isAdmin = requiredRole?.toUpperCase() === "ADMIN";
  const isReviewer = requiredRole?.toUpperCase() === "REVIEWER";
  const title = isReviewer ? "This area is for reviewers" : "This area is for administrators";
  const description = isAdmin
    ? "Your account needs the ADMIN or SUPER_ADMIN role to access the Admin Hub. If you believe this is a mistake, contact LankaSpot support to review your account access."
    : isReviewer
      ? "Your account needs the REVIEWER role to access advertisement reviews. If you believe this is a mistake, contact LankaSpot support to review your account access."
      : "This standalone application is restricted to authorized ADMIN, SUPER_ADMIN, and REVIEWER accounts.";

  return <main className="grid min-h-screen place-items-center bg-[#faf9ff] px-5 py-12">
    <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-9">
      <p className="text-xs font-extrabold tracking-[.12em] text-[#a04100]">ACCESS RESTRICTED</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[#001332]">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/sign-in" className="rounded-lg bg-[#ff6900] px-4 py-2.5 text-sm font-extrabold text-white">Return to sign in</Link></div>
    </section>
  </main>;
}
