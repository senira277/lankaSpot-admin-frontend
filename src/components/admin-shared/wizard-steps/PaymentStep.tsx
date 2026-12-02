import { ArrowRight, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney, type InvoiceView } from "@/lib/admin-flow/invoice";
import { InvoiceSummary } from "./InvoiceSummary";

interface PaymentStepProps {
  /** Null until a plan is chosen in step 4. */
  invoice: InvoiceView | null;
  error: string;
  submitting: boolean;
  onContinue: () => void;
}

export function PaymentStep({
  invoice,
  error,
  submitting,
  onContinue,
}: PaymentStepProps) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_.85fr]">
      <div className="space-y-4">
        <header>
          <p className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1.5 text-[9px] font-extrabold text-[#a04100]">
            <ShieldCheck size={12} aria-hidden="true" className="mr-1" />
            SECURE CARD PAYMENT
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#001332] sm:text-3xl">
            Step 5: Payment &amp; checkout
          </h1>

          <p className="mt-2 text-xs leading-5 text-slate-600">
            Review your invoice, then pay by credit or debit card. Card details
            are entered in PayHere’s secure window and are never stored in
            LankaSpot.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-sm font-extrabold text-[#001332]">
            Payment method
          </h2>

          <div className="mt-3 flex items-start gap-3 rounded-xl border border-[#ff6900] bg-orange-50/40 p-4 ring-1 ring-[#ff6900]">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#ff6900] text-white">
              <CreditCard size={16} aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <strong className="block text-xs font-extrabold text-[#001332]">
                Credit / debit card
              </strong>

              <span className="mt-1 block text-[10px] leading-5 text-slate-500">
                A secure PayHere window opens on this page for you to enter your
                card details. You never leave LankaSpot.
              </span>
            </span>

            <span className="shrink-0 rounded bg-indigo-50 px-2 py-1 text-[8px] font-extrabold text-slate-600">
              VIA PAYHERE
            </span>
          </div>
        </section>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#001332]">
            <Lock size={12} aria-hidden="true" />
            Secure checkout handoff
          </p>

          <p className="mt-1 text-[10px] leading-5 text-slate-600">
            Never share your banking PIN or one-time codes with LankaSpot. Your
            ad is submitted for review once the payment is confirmed.
          </p>
        </div>

        {!invoice && (
          <p
            role="alert"
            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800"
          >
            No plan is selected yet. Go back to Step 4 and choose a plan to
            continue.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700"
          >
            {error}
          </p>
        )}

        <Button
          type="button"
          disabled={submitting || !invoice}
          onClick={onContinue}
          className="w-full bg-[#ff6900] py-3 text-xs font-extrabold text-white hover:bg-[#e96000]"
        >
          {submitting
            ? "Preparing secure checkout…"
            : invoice
              ? `Pay ${formatMoney(invoice.totalPayable, invoice.currency)} securely`
              : "Pay securely"}

          <ArrowRight size={15} aria-hidden="true" />
        </Button>
      </div>

      <aside className="lg:sticky lg:top-4">
        {invoice && <InvoiceSummary invoice={invoice} />}
      </aside>
    </div>
  );
}