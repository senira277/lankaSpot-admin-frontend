"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileSearch, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLazyGetAdminQuoteWithMediaQuery } from "@/lib/store/adminCreateFlowApi";
import type {
  GetAdvertQuoteResponseData,
  LankaspotResponse,
} from "@/lib/store/adminFlowTypes";

const resumableStatuses = new Set(["IN_COMPLETE", "PENDING_REVIEW"]);

function isQuoteResponse(
  response: LankaspotResponse<GetAdvertQuoteResponseData>,
): response is LankaspotResponse<GetAdvertQuoteResponseData> & {
  data: GetAdvertQuoteResponseData;
} {
  return response.success && Boolean(response.data?.quote);
}

function formatUpdatedAt(updatedAt: string) {
  const date = new Date(updatedAt);
  return Number.isNaN(date.getTime())
    ? "Updated date unavailable"
    : `Updated ${date.toLocaleDateString("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`;
}

export function AdminLoadQuote() {
  const [reference, setReference] = useState("");
  const [quoteData, setQuoteData] = useState<GetAdvertQuoteResponseData | null>(null);
  const [error, setError] = useState("");
  const [loadQuote, { isFetching }] = useLazyGetAdminQuoteWithMediaQuery();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quoteRef = Number(reference.trim());
    if (!Number.isSafeInteger(quoteRef) || quoteRef <= 0) {
      setQuoteData(null);
      setError("Enter a valid quote reference.");
      return;
    }

    setError("");
    setQuoteData(null);
    try {
      const response = await loadQuote(quoteRef).unwrap();
      if (!isQuoteResponse(response)) {
        throw new Error(response.message || "No quote was found for that reference.");
      }
      setQuoteData(response.data);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : typeof requestError === "object" &&
              requestError !== null &&
              "data" in requestError &&
              typeof requestError.data === "object" &&
              requestError.data !== null &&
              "message" in requestError.data &&
              typeof requestError.data.message === "string"
            ? requestError.data.message
            : "The quote could not be loaded. Please try again.";
      setError(message);
    }
  }

  const quote = quoteData?.quote;
  const canResume = Boolean(quote && resumableStatuses.has(quote.status));
  const coverImage =
    quoteData?.media
      ?.filter(
        (media) =>
          media.mediaType === "IMAGE" &&
          media.mediaStatus !== "REJECTED" &&
          media.mediaStatus !== "REQUESTED_DELETION",
      )
      .sort((left, right) => Number(right.primary) - Number(left.primary) || left.sortOrder - right.sortOrder)[0]
      ?.url ?? quote?.coverImage ?? null;

  return (
    <section
      aria-labelledby="admin-load-quote-heading"
      className="mt-8 overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm"
    >
      <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,.85fr)] lg:items-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.12em] text-[#a04100]">
            Pick up where you left off
          </p>
          <h2
            id="admin-load-quote-heading"
            className="mt-1 text-xl font-extrabold text-[#001332] sm:text-2xl"
          >
            Load a quote
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Enter a quote reference to review its details and continue the admin
            create flow.
          </p>

          <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full max-w-sm">
              <Label htmlFor="admin-load-quote-reference" className="text-xs font-bold text-[#182c49]">
                Quote reference
              </Label>
              <Input
                id="admin-load-quote-reference"
                name="quoteRef"
                inputMode="numeric"
                autoComplete="off"
                value={reference}
                onChange={(event) => {
                  setReference(event.target.value);
                  setQuoteData(null);
                  setError("");
                }}
                placeholder="Enter quote reference"
                aria-describedby={error ? "admin-load-quote-error" : undefined}
                aria-invalid={Boolean(error)}
                className="mt-2 h-11 border-slate-200 bg-white text-sm"
              />
            </div>
            <Button
              type="submit"
              disabled={isFetching}
              className="min-h-11 cursor-pointer bg-[#ff6900] px-5 font-extrabold text-white hover:bg-[#e96000]"
            >
              {isFetching ? "Loading…" : "Load quote"}
            </Button>
          </form>
          {error && (
            <p id="admin-load-quote-error" role="alert" className="mt-3 text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}
        </div>

        <div aria-live="polite" aria-busy={isFetching}>
          {isFetching ? (
            <div className="flex min-h-36 items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="size-24 shrink-0 animate-pulse rounded-lg bg-slate-200" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
              </div>
              <span className="sr-only">Loading quote details.</span>
            </div>
          ) : quote ? (
            <article className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex gap-4 p-4">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-indigo-100">
                  {coverImage ? (
                    <Image
                      src={coverImage}
                      alt=""
                      fill
                      unoptimized
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-[#263d6b]">
                      <FileSearch size={28} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-extrabold uppercase tracking-wide text-[#a04100]">
                    Quote ref {quote.quoteRef}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-extrabold text-[#001332]">
                    {quote.title || "Untitled property quote"}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                    <MapPin size={13} aria-hidden="true" className="shrink-0 text-[#a04100]" />
                    <span className="truncate">{[quote.city, quote.district].filter(Boolean).join(", ") || "Location not set"}</span>
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#182c49]">
                    Rs. {quote.price.toLocaleString("en-LK")}
                    <span className="ml-2 font-medium text-slate-500">{quote.categoryName}</span>
                  </p>
                </div>
              </div>
              <dl className="grid gap-3 border-t border-slate-200 bg-white px-4 py-3 text-xs sm:grid-cols-3">
                <div className="min-w-0">
                  <dt className="font-bold uppercase tracking-wide text-slate-400">Customer</dt>
                  <dd className="mt-1 truncate font-semibold text-slate-700">{quoteData.customerDetails.customerName}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="font-bold uppercase tracking-wide text-slate-400">Email</dt>
                  <dd className="mt-1 truncate font-semibold text-slate-700">{quoteData.customerDetails.customerEmail}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="font-bold uppercase tracking-wide text-slate-400">Phone</dt>
                  <dd className="mt-1 truncate font-semibold text-slate-700">{quoteData.customerDetails.customerPhoneNumber.filter(Boolean).join(", ")}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold text-slate-500">{formatUpdatedAt(quote.updatedAt)}</p>
                  {!canResume && (
                    <p id="admin-load-quote-not-resumable" className="mt-1 text-[10px] font-semibold text-slate-600">
                      This quote is {quote.status.toLowerCase().replaceAll("_", " ")} and cannot be resumed in create flow.
                    </p>
                  )}
                </div>
                {canResume ? (
                  <Link
                    href={`/admin/create-quote?quoteRef=${encodeURIComponent(String(quote.quoteRef))}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#ff6900] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#e96000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6900] focus-visible:ring-offset-2"
                  >
                    Continue quote
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ) : (
                  <Button
                    type="button"
                    disabled
                    aria-describedby="admin-load-quote-not-resumable"
                    variant="outline"
                    className="min-h-10"
                  >
                    Cannot resume
                  </Button>
                )}
              </div>
            </article>
          ) : (
            <div className="flex min-h-36 items-center gap-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#a04100]">
                <FileSearch size={22} aria-hidden="true" />
              </span>
              <p className="text-sm leading-6 text-slate-500">
                A quote summary will appear here after you enter its reference.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
