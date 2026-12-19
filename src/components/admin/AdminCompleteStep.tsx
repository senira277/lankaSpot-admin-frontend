import Link from "next/link";
import { CheckCircle2, FilePlus2, LayoutDashboard } from "lucide-react";

export function AdminCompleteStep({
  quoteRef,
  orderId,
  onCreateAnotherQuote,
}: {
  quoteRef: number | null;
  orderId: string;
  onCreateAnotherQuote: () => void;
}) {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-7 text-center shadow-sm sm:p-10">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-700">
        <CheckCircle2 size={34} aria-hidden="true" />
      </span>
      <p className="mt-5 text-xs font-extrabold uppercase tracking-[.12em] text-emerald-700">
        Quote complete
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-[#001332] sm:text-3xl">
        The customer quote is ready
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        The quote has been submitted and payment was confirmed.
      </p>
      {quoteRef !== null && (
        <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Quote reference: <strong className="text-[#001332]">{quoteRef}</strong>
        </p>
      )}
      {orderId && (
        <p className="mt-2 text-xs text-slate-500">
          Order ID: <span className="font-semibold">{orderId}</span>
        </p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/admin"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <LayoutDashboard size={16} aria-hidden="true" />
          Admin Hub
        </Link>
        <button
          type="button"
          onClick={onCreateAnotherQuote}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#ff6900] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#e96000]"
        >
          <FilePlus2 size={16} aria-hidden="true" />
          Create another quote
        </button>
      </div>
    </section>
  );
}
