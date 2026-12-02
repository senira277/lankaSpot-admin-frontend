import { FileText, ShieldCheck, Tag } from "lucide-react";
import { formatMoney, type InvoiceView } from "@/lib/admin-flow/invoice";

interface InvoiceSummaryProps {
  invoice: InvoiceView;
}

export function InvoiceSummary({ invoice }: InvoiceSummaryProps) {
  const isPreview = invoice.invoiceNumber === null;

  return (
    <section
      aria-label="Invoice summary"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <header className="bg-[#001332] px-5 py-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-wide text-orange-300">
            <FileText size={12} aria-hidden="true" />
            {isPreview ? "INVOICE PREVIEW" : "INVOICE"}
          </p>

          {invoice.invoiceNumber && (
            <span className="font-mono text-[10px] font-bold">
              {invoice.invoiceNumber}
            </span>
          )}
        </div>

        <h2 className="mt-2 text-base font-extrabold">
          Plan &amp; invoice summary
        </h2>

        <p className="mt-1 truncate text-[10px] text-slate-300">
          {invoice.listingTitle}
          {invoice.quoteRef ? ` · Quote #${invoice.quoteRef}` : ""}
        </p>
      </header>

      <div className="p-5">
        <ul className="divide-y divide-slate-100">
          {invoice.lines.map((line) => (
            <li
              key={line.id}
              className="flex items-start justify-between gap-3 py-3 first:pt-0"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#001332]">
                  {line.name}

                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[8px] font-extrabold text-slate-600">
                    {line.kind === "PLAN" ? "PLAN" : "ADD-ON"}
                  </span>
                </p>

                <p className="mt-0.5 text-[10px] text-slate-500">
                  {line.detail}
                </p>
              </div>

              <strong className="shrink-0 text-xs text-[#001332]">
                {formatMoney(line.amount, invoice.currency)}
              </strong>
            </li>
          ))}
        </ul>

        <dl className="mt-1 space-y-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex justify-between text-slate-500">
            <dt>Subtotal</dt>
            <dd className="font-bold text-[#001332]">
              {formatMoney(invoice.subtotal, invoice.currency)}
            </dd>
          </div>

          {invoice.discount && (
            <div className="flex justify-between gap-3 text-emerald-700">
              <dt className="flex min-w-0 items-center gap-1">
                <Tag size={11} aria-hidden="true" className="shrink-0" />
                <span className="truncate">
                  Discount ({invoice.discount.percentage}% ·{" "}
                  <span className="font-mono font-bold">
                    {invoice.discount.code}
                  </span>
                  )
                </span>
              </dt>

              <dd className="shrink-0 font-bold">
                − {formatMoney(invoice.discount.amount, invoice.currency)}
              </dd>
            </div>
          )}

          <div className="flex items-baseline justify-between border-t border-dashed border-slate-200 pt-3 font-extrabold text-[#001332]">
            <dt>Total payable</dt>
            <dd className="text-lg text-[#a04100]">
              {formatMoney(invoice.totalPayable, invoice.currency)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-[9px] leading-4 text-emerald-900">
          <ShieldCheck
            size={15}
            aria-hidden="true"
            className="shrink-0"
          />

          <span>
            {isPreview
              ? "This is a preview. Your official invoice is issued once payment is confirmed, and you can download it as a PDF."
              : "Keep this invoice for your records."}
          </span>
        </div>
      </div>
    </section>
  );
}