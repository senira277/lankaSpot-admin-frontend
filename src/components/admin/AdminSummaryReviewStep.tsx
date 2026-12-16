"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { MapPin } from "lucide-react";
import { LocalLoader } from "@/components/ui/Loader";
import type { AdQuote } from "@/lib/admin-flow/types";
import type { Feature } from "@/lib/admin-flow/types";
import { quoteToListingPreview } from "@/lib/admin-flow/listingPreview";
import { isWithinSriLankaCoordinates } from "@/lib/admin-flow/propertyLocation";
import type { UploadedAdvertMediaDTO } from "@/lib/store/adminFlowTypes";
import type { AdminCustomerDetails } from "@/lib/store/adminCreateFlowApi";
import { ListingLivePreview } from "@/components/admin-shared/ListingLivePreview";

const PropertyLocationMap = dynamic(
  () => import("@/components/admin-shared/wizard-steps/PropertyLocationMap").then((module) => module.PropertyLocationMap),
  {
    ssr: false,
    loading: () => <LocalLoader size="sm" className="h-[240px] rounded-xl bg-slate-100" />,
  },
);

export function AdminSummaryReviewStep({
  quote,
  customer,
  savedMedia,
  photoPreviews,
  availableFeatures,
  onEdit,
  onEditLocation,
}: {
  quote: AdQuote;
  customer: AdminCustomerDetails;
  savedMedia: UploadedAdvertMediaDTO[];
  photoPreviews: string[];
  availableFeatures: Feature[];
  onEdit: (step: 1 | 2) => void;
  onEditLocation: () => void;
}) {
  const listing = useMemo(() => {
    const savedPhotos = savedMedia
      .filter((media) => media.mediaType === "IMAGE" && !["REQUESTED_DELETION", "REJECTED"].includes(media.mediaStatus))
      .sort((left, right) => Number(right.primary) - Number(left.primary) || left.sortOrder - right.sortOrder)
      .map((media) => media.url);
    return quoteToListingPreview(quote, savedPhotos.length ? savedPhotos : photoPreviews, availableFeatures);
  }, [availableFeatures, photoPreviews, quote, savedMedia]);

  const pinLatitude = typeof quote.latitude === "number" ? quote.latitude : null;
  const pinLongitude = typeof quote.longitude === "number" ? quote.longitude : null;
  const hasPrivatePin = Boolean(quote.propertyLocationConsent) &&
    pinLatitude !== null &&
    pinLongitude !== null &&
    isWithinSriLankaCoordinates(pinLatitude, pinLongitude);

  return (
    <div>
      <header className="mb-5">
        <p className="text-[9px] font-extrabold tracking-wide text-[#a04100]">
          STEP 3 OF 6 · REVIEW
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#001332] sm:text-3xl">
          Review the customer quote
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Check the customer details and listing preview before continuing.
        </p>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-xs font-extrabold text-[#001332]">
            PROPERTY LISTING PREVIEW
          </h2>
          <ListingLivePreview listing={listing} />
        </section>

        <aside className="space-y-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#001332]">Customer details</h2>
            <dl className="mt-3 space-y-3">
              {[
                ["Name", customer.customerName],
                ["Email", customer.customerEmail],
                ["Phone", customer.customerPhoneNumber.filter(Boolean).join(", ")],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</dt>
                  <dd className="mt-0.5 break-words text-sm font-semibold text-slate-700">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-extrabold text-[#001332]">Private property location</h2>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {quote.propertyLocationConsent
                    ? "The exact pin is private and will not appear on the public listing."
                    : "No exact property pin has been added."}
                </p>
              </div>
              <button
                type="button"
                onClick={onEditLocation}
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-extrabold text-[#a04100] hover:border-orange-300 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6900]"
              >
                <MapPin size={14} aria-hidden="true" />
                Edit
              </button>
            </div>
            {hasPrivatePin && pinLatitude !== null && pinLongitude !== null && (
              <div className="relative z-0 isolate mt-3 overflow-hidden rounded-xl border border-slate-200">
                <PropertyLocationMap
                  latitude={pinLatitude}
                  longitude={pinLongitude}
                  readOnly
                  onReadOnlyClick={onEditLocation}
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#001332]">Quick edit</h2>
            <button
              type="button"
              onClick={() => onEdit(1)}
              className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 text-left"
            >
              <span>
                <strong className="block text-xs text-[#001332]">Step 1: Property info</strong>
                <small className="text-[10px] text-slate-500">Location and property details</small>
              </span>
              <span className="text-xs font-bold text-[#a04100]">Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(2)}
              className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 text-left"
            >
              <span>
                <strong className="block text-xs text-[#001332]">Step 2: Photos</strong>
                <small className="text-[10px] text-slate-500">{listing.photoUrls.length} photos saved</small>
              </span>
              <span className="text-xs font-bold text-[#a04100]">Edit</span>
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
