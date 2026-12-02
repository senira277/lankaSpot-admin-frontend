import type { ReactNode } from "react";
import Image from "next/image";
import { BadgeCheck, BedDouble, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import type { AdQuoteFeatureDTO } from "@/lib/admin-flow/types";
import type { ListingPreviewData } from "@/lib/admin-flow/listingPreview";

type ListingLivePreviewProps = {
  listing: ListingPreviewData;
  contactSection?: ReactNode;
};

function featureLabel(f: AdQuoteFeatureDTO) {
  if (!f.value) return f.name;
  return `${f.name}: ${f.value}${f.unit ? ` ${f.unit}` : ""}`;
}

function PreviewImage({ src, alt }: { src: string; alt: string }) {
  if (src.startsWith("blob:") || src.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="h-full w-full object-cover" />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 1024px) 100vw, 50vw"
      className="object-cover"
    />
  );
}

export function ListingLivePreview({ listing, contactSection }: ListingLivePreviewProps) {
  const hasUploadedPhoto = listing.photoUrls.length > 0;
  const cover = listing.photoUrls[0] ?? "/assets/property-4.jpeg";
  const thumbs = listing.photoUrls.slice(1, 5);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-[16/9] bg-slate-100">
        <PreviewImage src={cover} alt="Property preview" />
        <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[9px] font-extrabold text-white">
          <BadgeCheck size={11} aria-hidden="true" className="mr-1 inline" />
          {listing.aiGenerated ? "AI Quote Preview" : "Ad Preview"}
        </span>
        {listing.trustScore !== undefined && (
          <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2 py-1.5 text-[9px] font-extrabold text-[#001332]">
            <ShieldCheck size={11} aria-hidden="true" className="mr-1 inline text-emerald-600" />
            Trust score {listing.trustScore}%
          </span>
        )}
        {!hasUploadedPhoto && (
          <span className="absolute bottom-3 left-3 rounded bg-white/90 px-2 py-1 text-[8px] font-bold text-slate-600">
            Sample photo · upload your own images
          </span>
        )}
        {listing.price > 0 && (
          <span className="absolute bottom-0 left-0 bg-[#001332]/90 px-3 py-2 text-white">
            <strong className="text-lg font-extrabold">
              Rs. {listing.price.toLocaleString("en-LK")}
            </strong>
            {listing.functionalGroup?.name === "rent" && <span className="ml-1 text-[9px]">/mo</span>}
          </span>
        )}
      </div>

      {thumbs.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5 border-b border-slate-100 p-2">
          {thumbs.map((url) => (
            <div key={url} className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100">
              <PreviewImage src={url} alt="Property photo" />
            </div>
          ))}
        </div>
      )}

      <div className="p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-extrabold text-[#263d6b]">
            {listing.categoryName || "Rental property"}
          </span>
          {listing.aiGenerated && (
            <span className="rounded-full bg-orange-50 px-2 py-1 text-[8px] font-bold text-[#a04100]">
              <Sparkles size={10} aria-hidden="true" className="mr-1 inline" />
              AI-assisted copy
            </span>
          )}
        </div>

        <h3 className="text-base font-extrabold leading-snug text-[#001332]">
          {listing.title || "Your property title will appear here"}
        </h3>

        <p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
          <span>
            <MapPin size={12} aria-hidden="true" className="mr-1 inline text-[#a04100]" />
            {listing.town || "Town"}
          </span>
          {listing.nearestLandmark && (
            <span className="rounded-full bg-emerald-50 px-2 py-1 font-bold text-emerald-800">
              {listing.nearestLandmark}
            </span>
          )}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { label: "Property", value: listing.categoryName || "Rental property", icon: BedDouble },
            { label: "District", value: listing.district || "Location to be added", icon: MapPin },
            { label: "City", value: listing.city || "Location to be added", icon: MapPin },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border border-slate-100 bg-indigo-50/50 p-2.5">
              <p className="text-[8px] font-bold text-slate-400">
                <Icon size={11} aria-hidden="true" className="mr-1 inline" />
                {label}
              </p>
              <p className="mt-1 truncate text-[9px] font-extrabold text-[#001332]">{value}</p>
            </div>
          ))}
        </div>

        {listing.features.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {listing.features.map((f) => (
              <li key={f.id} className="rounded-full border border-slate-200 px-2 py-1 text-[8px] font-semibold text-slate-600">
                {featureLabel(f)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <p className="text-[8px] font-extrabold uppercase tracking-wide text-slate-400">
            Advertisement description
          </p>
          <p className="mt-1 line-clamp-5 whitespace-pre-line text-[10px] leading-5 text-slate-600">
            {listing.description || "Your advertisement description will appear here."}
          </p>
        </div>

        {contactSection}
      </div>
    </article>
  );
}
