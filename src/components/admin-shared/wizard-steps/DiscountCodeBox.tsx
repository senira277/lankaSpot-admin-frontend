"use client";

import { useId, useState, type FormEvent } from "react";
import { Check, Loader2, Ticket } from "lucide-react";
import type { AppliedDiscount } from "@/lib/store/adminFlowTypes";

interface DiscountCodeBoxProps {
  applied: AppliedDiscount | null;
  /** True until a plan is chosen; a code needs something to apply to. */
  disabled?: boolean;
  /** Validates the code. Must throw an Error whose message is shown under the input. */
  onApply: (code: string) => Promise<void>;
  onRemove: () => void;
}

export function DiscountCodeBox({
  applied,
  disabled = false,
  onApply,
  onRemove,
}: DiscountCodeBoxProps) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Only surrounding whitespace is trimmed. Case is kept exactly as typed
    // because discount codes are case-sensitive.
    const trimmed = code.trim();

    if (!trimmed || pending || disabled) return;

    setPending(true);
    setError("");

    try {
      await onApply(trimmed);
      setCode("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn’t apply this code. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  function handleRemove() {
    setError("");
    setCode("");
    onRemove();
  }

  /* ------------------------------ Applied ------------------------------ */

  if (applied) {
    return (
      <section
        aria-label="Discount code"
        className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
              <Check size={16} aria-hidden="true" />
            </span>

            <div>
              <p className="text-xs font-extrabold text-emerald-900">
                Discount code applied
              </p>

              <p className="mt-1 text-[10px] leading-5 text-emerald-900/80">
                <span className="rounded-md border border-dashed border-emerald-400 bg-white px-1.5 py-0.5 font-mono font-bold text-emerald-900">
                  {applied.code}
                </span>{" "}
                takes {applied.percentage}% off your total.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold text-emerald-800 underline-offset-2 hover:bg-emerald-100 hover:underline"
          >
            Remove
          </button>
        </div>
      </section>
    );
  }

  /* ------------------------------- Idle -------------------------------- */

  return (
    <section
      aria-label="Discount code"
      className="rounded-2xl border border-dashed border-orange-300 bg-orange-50/50 p-4"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-100 text-[#ff6900]">
          <Ticket size={16} aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-xs font-extrabold text-[#001332]">
            Have a discount code?
          </h2>

          <p id={hintId} className="mt-0.5 text-[10px] leading-5 text-slate-500">
            {disabled
              ? "Choose a plan first, then enter your code."
              : "Codes are case-sensitive. Enter it exactly as you received it."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          Discount code
        </label>

        <input
          id={inputId}
          type="text"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            if (error) setError("");
          }}
          maxLength={100}
          disabled={disabled || pending}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Enter code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className={`min-w-0 flex-1 rounded-lg border bg-white px-3 py-2.5 font-mono text-xs font-semibold tracking-wide text-[#001332] outline-none transition placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
            error
              ? "border-rose-300 focus:ring-rose-100"
              : "border-slate-200 focus:border-[#ff6900] focus:ring-orange-100"
          }`}
        />

        <button
          type="submit"
          disabled={disabled || pending || code.trim().length === 0}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#ff6900] px-4 py-2.5 text-[10px] font-extrabold text-white transition hover:bg-[#e96000] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && (
            <Loader2 size={12} aria-hidden="true" className="animate-spin" />
          )}
          {pending ? "Checking…" : "Apply"}
        </button>
      </form>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-[10px] font-semibold leading-5 text-rose-700"
        >
          {error}
        </p>
      )}
    </section>
  );
}