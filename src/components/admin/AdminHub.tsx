import Link from "next/link";
import { ArrowRight, FilePlus2, ShieldCheck } from "lucide-react";
import { AdminAmendLauncher } from "./AdminAmendLauncher";
import { AdminLoadQuote } from "./AdminLoadQuote";

export function AdminHub({ amendmentsSubmitted = false }: { amendmentsSubmitted?: boolean }) {
  return (
    <div className="min-h-screen bg-[#faf9ff]">
      <main className="page-width py-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#a04100]">
            LankaSpot operations
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#001332] sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create a property quote on behalf of a customer and manage the
            listing details through the standard quote workflow.
          </p>
        </div>

        {amendmentsSubmitted && (
          <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            Advertisement amendments were submitted successfully.
          </p>
        )}

        <AdminLoadQuote />

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/admin/create-quote"
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6900]"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-[#a04100]">
              <FilePlus2 size={21} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-lg font-extrabold text-[#001332]">
              Create a quote
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter the customer&apos;s contact details, then add the property,
              photos, and plan information.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#a04100]">
              Start a new quote
              <ArrowRight size={16} aria-hidden="true" className="transition group-hover:translate-x-1" />
            </span>
          </Link>

          <AdminAmendLauncher />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-[#263d6b]">
              <ShieldCheck size={21} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-lg font-extrabold text-[#001332]">
              Admin access
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Admin workspace and quote actions are restricted to accounts with
              the ADMIN or SUPER_ADMIN role.
            </p>
          </section>
        </section>
      </main>
    </div>
  );
}
