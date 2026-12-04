"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { LocalLoader } from "@/components/ui/Loader";
import { getValidPropertyCoordinates } from "@/lib/admin-flow/propertyLocation";
import type { AdQuoteFeatureDTO } from "@/lib/admin-flow/types";
import { ADMIN_ROLE, REVIEWER_ROLE, hasRoleForArea } from "@/lib/auth/roles";
import {
  useLazyGetAdminAdvertisementQuery,
} from "@/lib/store/adminAmendFlowApi";
import type {
  AdminQuoteDTO,
  GetAdminAdvertisementData,
  LankaspotResponse,
  MediaDefDTO,
} from "@/lib/store/adminFlowTypes";
import {
  useLazyGetReviewerAdvertisementQuery,
  type ReviewerAdvertisementDTO,
  type ReviewerQuoteDTO,
} from "@/lib/store/reviewerApi";
import { useAppSelector } from "@/lib/store/hooks";

type SearchAdvertisement = {
  advertisementRef: string;
  status?: string;
  reason?: string;
  quote?: AdminQuoteDTO | ReviewerQuoteDTO | null;
  media?: MediaDefDTO[];
  features?: AdQuoteFeatureDTO[];
  contact?: { phoneNumber: string }[] | null;
};

function readErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object") {
      if ("message" in data && typeof data.message === "string") return data.message;
      if ("error" in data && typeof data.error === "string") return data.error;
    }
  }
  if (error instanceof Error) return error.message;
  return "Could not load this advertisement. Check the reference and try again.";
}

function unwrapResponse<T>(
  response: LankaspotResponse<T>,
  fallback: string,
): T {
  if (!response.success || !response.data) {
    throw new Error(response.message || fallback);
  }
  return response.data;
}

function formatPrice(price: number): string {
  return `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;
}

export function AdvertisementSearch() {
  const roles = useAppSelector((state) => state.auth.user?.roles);
  const isReviewer = hasRoleForArea(roles, REVIEWER_ROLE);
  const canAmend = hasRoleForArea(roles, ADMIN_ROLE);
  const [reference, setReference] = useState("");
  const [advertisement, setAdvertisement] = useState<SearchAdvertisement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadAdminAdvertisement] = useLazyGetAdminAdvertisementQuery();
  const [loadReviewerAdvertisement] = useLazyGetReviewerAdvertisementQuery();

  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedReference = reference.trim();
    if (!normalizedReference) {
      setError("Enter an advertisement reference.");
      setAdvertisement(null);
      return;
    }

    setError("");
    setAdvertisement(null);
    setIsLoading(true);
    try {
      if (isReviewer) {
        const response = await loadReviewerAdvertisement(normalizedReference, true).unwrap();
        const data = unwrapResponse<ReviewerAdvertisementDTO>(
          response,
          "Advertisement details were not returned.",
        );
        setAdvertisement(data);
      } else {
        const response = await loadAdminAdvertisement(normalizedReference, true).unwrap();
        const data: GetAdminAdvertisementData =
          "success" in response
            ? unwrapResponse(response, "Advertisement details were not returned.")
            : response;
        setAdvertisement({ ...data.advertisement, reason: data.reason });
      }
    } catch (requestError) {
      setError(readErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const quote = advertisement?.quote;
  const media = advertisement?.media ?? [];
  const features = advertisement?.features ?? [];
  const exactLocation =
    isReviewer && quote?.propertyLocationConsent
      ? getValidPropertyCoordinates(quote.latitude, quote.longitude)
      : null;

  return (
    <div className="min-h-screen bg-[#faf9ff]">
      <div className="page-width py-7 sm:py-10">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#a04100]">
            Advertisement directory
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#001332]">
            Search advertisements
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Search by advertisement reference to review the complete listing,
            media, and contact details available to your role.
          </p>
        </div>

        <form
          onSubmit={search}
          className="mt-7 flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
        >
          <label className="flex-1">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">
              Advertisement reference
            </span>
            <input
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="Enter a reference"
              autoComplete="off"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 items-center justify-center gap-2 self-end rounded-xl bg-[#ff6900] px-5 text-sm font-extrabold text-white transition hover:bg-[#e96000] disabled:cursor-wait disabled:opacity-60"
          >
            <Search size={16} aria-hidden="true" />
            Search
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 max-w-3xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            {error}
          </p>
        )}

        {isLoading && <LocalLoader className="mt-5 min-h-64 max-w-3xl rounded-2xl border border-slate-200 bg-white" />}

        {advertisement && (
          <section aria-label="Advertisement details" className="mt-6 max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Advertisement #{advertisement.advertisementRef}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#001332]">
                  {quote?.title ?? "Advertisement details"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {(advertisement.status || quote?.status) && (
                  <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800">
                    {(advertisement.status ?? quote?.status)?.replaceAll("_", " ")}
                  </span>
                )}
                {canAmend && quote?.status === "REQUESTED_CHANGES" && (
                  <a
                    href={`/admin/amend-advertisement?advertisementRef=${encodeURIComponent(advertisement.advertisementRef)}`}
                    className="rounded-xl bg-[#ff6900] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#e96000]"
                  >
                    Amend advertisement
                  </a>
                )}
              </div>
            </div>

            {advertisement.reason && (
              <div className="border-b border-slate-100 bg-orange-50/60 px-5 py-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#a04100]">
                  Latest review feedback
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">
                  {advertisement.reason}
                </p>
              </div>
            )}

            {media.length > 0 && (
              <div className="grid gap-3 border-b border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {media.map((item) => (
                  <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200">
                    {item.mediaType === "IMAGE" ? (
                      <div className="relative aspect-[16/10] bg-slate-100">
                        <Image
                          src={item.url}
                          alt={`Advertisement ${advertisement.advertisementRef} photo${item.primary ? " - cover" : ""}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="grid aspect-[16/10] place-items-center bg-slate-50 text-sm font-bold text-[#a04100] underline"
                      >
                        Open video
                      </a>
                    )}
                    <p className="px-3 py-2 text-xs font-semibold text-slate-600">
                      {item.primary ? "Cover image" : item.mediaType === "IMAGE" ? "Property image" : "Video"}
                      {item.reviewerApprovalStatus && ` · ${item.reviewerApprovalStatus.replaceAll("_", " ")}`}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(250px,1fr)]">
              <div className="space-y-5">
                <section>
                  <h3 className="text-sm font-extrabold text-[#001332]">Property details</h3>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Detail label="Category" value={quote?.categoryName} />
                    <Detail label="Listing goal" value={quote?.functionalGroup?.name?.replaceAll("_", " ")} />
                    <Detail label="Price" value={quote ? formatPrice(quote.price) : undefined} />
                    <Detail label="Location" value={[quote?.town, quote?.city, quote?.district].filter(Boolean).join(", ")} />
                    <Detail label="Nearest landmark" value={quote?.nearestLandmark} />
                    <Detail
                      label="Distance to landmark"
                      value={quote?.distanceToNearestLandmarkInKm == null ? undefined : `${quote.distanceToNearestLandmarkInKm} km`}
                    />
                    <Detail label="Address" value={quote?.address} />
                    <Detail label="Quote reference" value={quote?.quoteRef == null ? undefined : String(quote.quoteRef)} />
                  </dl>
                </section>

                <section>
                  <h3 className="text-sm font-extrabold text-[#001332]">Description</h3>
                  <p className="mt-2 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    {quote?.description?.trim() || "No description provided."}
                  </p>
                </section>

                {features.length > 0 && (
                  <section>
                    <h3 className="text-sm font-extrabold text-[#001332]">Property features</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {features.map((feature) => (
                        <span key={feature.id} className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          {feature.name}{feature.value ? `: ${feature.value}${feature.unit ? ` ${feature.unit}` : ""}` : ""}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {quote && (
                  <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                    <h3 className="text-sm font-extrabold text-[#253b60]">Property location consent</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-700">
                      {quote.propertyLocationConsent ? "Consent was provided for exact property location." : "Exact property location was not provided with consent."}
                    </p>
                    {isReviewer && "propertyLocationConsentText" in quote && quote.propertyLocationConsentText && (
                      <p className="mt-2 text-xs leading-5 text-slate-600">{quote.propertyLocationConsentText}</p>
                    )}
                    {isReviewer && "propertyLocationConsentVersion" in quote && quote.propertyLocationConsentVersion && (
                      <p className="mt-1 text-[10px] text-slate-500">Consent wording version: {quote.propertyLocationConsentVersion}</p>
                    )}
                    {exactLocation && (
                      <p className="mt-2 text-xs font-bold text-[#253b60]">
                        Private coordinates: {exactLocation.latitude}, {exactLocation.longitude}
                      </p>
                    )}
                  </section>
                )}
              </div>

              <aside className="h-fit rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-extrabold text-[#001332]">Advertiser contact</h3>
                {advertisement.contact?.length ? (
                  <ul className="mt-3 space-y-2">
                    {advertisement.contact.map((contact, index) => (
                      <li key={`${contact.phoneNumber}-${index}`} className="rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                        {contact.phoneNumber}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">Contact details unavailable.</p>
                )}
              </aside>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
      <dt className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-slate-700">{value?.trim() || "Not provided"}</dd>
    </div>
  );
}
