"use client";

import Image from "next/image";
import { useState } from "react";
import { Building2, Check, Copy, Image as ImageIcon, MapPin, ShieldCheck, X } from "lucide-react";
import { REVIEWER_MAX_IMAGES, type ReviewerAdvertisementDTO, type ReviewerSectionDecision } from "@/lib/store/reviewerApi";
import type { ReviewerApprovalStatus } from "@/lib/store/adminFlowTypes";
import { getValidPropertyCoordinates } from "@/lib/admin-flow/propertyLocation";

const APPROVAL_REASON = "I confirm that I reviewed this advertisement and it complies with LankaSpot's advertisement rules.";
const money = (price: number) => `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;
const dateLabel = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Recently submitted" : date.toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" });
};
const cleanPreviousReason = (value?: string) => (value ?? "")
  .replace(/\s*Media review:[\s\S]*$/i, "")
  .replace(/^\s*Reason:\s*/i, "")
  .trim();

export function ViewAdvertisement({
  advertisement,
  busy,
  onConfirmDecision,
}: {
  advertisement: ReviewerAdvertisementDTO;
  busy: boolean;
  onConfirmDecision: (
    status: "APPROVED" | "REJECTED",
    reason: string,
    mediaReviews: Array<{ id: number; reviewerApprovalStatus: ReviewerApprovalStatus }>,
    quoteReviewerApprovalStatus: ReviewerApprovalStatus,
  ) => Promise<void>;
}) {
  const [imageDecisions, setImageDecisions] = useState<Record<number, ReviewerSectionDecision>>(
    () => Object.fromEntries(
      (advertisement.media ?? []).flatMap((image) =>
        image.mediaType === "IMAGE" &&
        (image.reviewerApprovalStatus === "APPROVED" ||
          image.reviewerApprovalStatus === "REJECTED")
          ? [[image.id, image.reviewerApprovalStatus]]
          : [],
      ),
    ),
  );
  const [detailsDecision, setDetailsDecision] = useState<ReviewerSectionDecision | null>(null);
  const [approvalConfirmed, setApprovalConfirmed] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [pendingDecision, setPendingDecision] = useState<"APPROVED" | "REJECTED" | null>(null);
  const [locationCopyStatus, setLocationCopyStatus] = useState("");
  const quote = advertisement.quote;
  const previousReviewReason = cleanPreviousReason(advertisement.reason);
  const images = (advertisement.media ?? []).filter((media) => media.mediaType === "IMAGE");
  const features = advertisement.features ?? [];
  const allImagesApproved = images.length > 0 && images.every((image) => imageDecisions[image.id] === "APPROVED");
  const rejectedImages = images.filter((image) => imageDecisions[image.id] === "REJECTED");
  const hasRejection = rejectedImages.length > 0 || detailsDecision === "REJECTED";
  const canApprove = allImagesApproved && detailsDecision === "APPROVED";

  if (!quote) {
    return <div className="grid min-h-[360px] place-items-center p-8 text-center"><div><h2 className="text-base font-extrabold text-[#001332]">Advertisement details are unavailable</h2><p className="mt-2 text-sm text-slate-500">No quote details were returned for advertisement #{advertisement.advertisementRef}. This submission cannot be reviewed yet.</p></div></div>;
  }

  const privateLocation = quote.propertyLocationConsent
    ? getValidPropertyCoordinates(quote.latitude, quote.longitude)
    : null;
  const cover = images.find((media) => media.primary) ?? images[0];
  const mediaSummary = images.map((image, index) => `Image ${index + 1} (${image.id}): ${imageDecisions[image.id] ?? "not reviewed"}`).join("; ");
  const decisionSummary = `Media review: ${mediaSummary || "no images"}. Property details: ${detailsDecision ?? "not reviewed"}.`;
  const reason = pendingDecision === "APPROVED" ? `${APPROVAL_REASON}\n\n${decisionSummary}` : `${rejectionReason.trim()}\n\n${decisionSummary}`;

  const copyPrivateLocation = async () => {
    if (!privateLocation) return;
    try {
      await navigator.clipboard.writeText(
        `${privateLocation.latitude}, ${privateLocation.longitude}`,
      );
      setLocationCopyStatus("Exact location copied. Paste it into your approved mapping tool.");
    } catch {
      setLocationCopyStatus("Could not copy the location. Check clipboard permissions and try again.");
    }
  };

  const confirm = async () => {
    if (!pendingDecision || (pendingDecision === "APPROVED" && (!canApprove || !approvalConfirmed)) || (pendingDecision === "REJECTED" && (!hasRejection || !rejectionReason.trim()))) return;
    try {
      const mediaReviews = images.map((image) => ({
        id: image.id,
        reviewerApprovalStatus: imageDecisions[image.id] ?? "PENDING_REVIEW",
      }));
      await onConfirmDecision(
        pendingDecision,
        reason,
        mediaReviews,
        detailsDecision ?? "PENDING_REVIEW",
      );
      setPendingDecision(null);
    } catch {
      // The dashboard displays the mutation error; keep confirmation open for retry.
    }
  };

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5"><div className="flex items-center gap-2 text-[11px] font-bold text-slate-500"><span className="rounded-md bg-indigo-50 px-2 py-1 text-[#334b72]">{quote.categoryName}</span><span>Advertisement #{advertisement.advertisementRef}</span><span>·</span><span>{dateLabel(quote.createdAt)}</span></div><span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-orange-700"><span className="size-1.5 rounded-full bg-orange-500" />Needs decision</span></div>

    {previousReviewReason && <section aria-label="Previous reviewer feedback" className="mx-4 mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:mx-5 sm:p-5"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Previous reviewer feedback</p><p className="mt-2 break-words border-l-2 border-orange-400 pl-3 text-sm leading-6 text-slate-700">{previousReviewReason}</p></section>}

    <div className="relative mt-4 aspect-[16/8] max-h-[320px] bg-slate-100">{(cover?.url ?? quote.coverImage) ? <Image src={(cover?.url ?? quote.coverImage)!} alt={`Cover photo for ${quote.title}`} fill unoptimized sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" /> : <div className="absolute inset-0 grid place-items-center text-slate-500"><span className="flex items-center gap-2 text-xs font-semibold"><ImageIcon size={18} />No cover image available</span></div>}<span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#001332]/85 px-2.5 py-1.5 text-[10px] font-bold text-white"><ImageIcon size={13} />{images.length} {images.length === 1 ? "photo" : "photos"} submitted</span></div>

    <div className="space-y-5 p-4 sm:p-5">
      <section aria-labelledby="media-review-title" className="rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="media-review-title" className="text-base font-extrabold text-[#001332]">1. Media review</h2><p className="mt-1 text-xs text-slate-500">Approve or reject every submitted image individually.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{Object.keys(imageDecisions).length}/{images.length} reviewed</span></div>
        {images.length > REVIEWER_MAX_IMAGES && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">This advertisement has {images.length} images, above the supported limit of {REVIEWER_MAX_IMAGES}. Review each returned image before deciding.</p>}
        {images.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{images.map((media, index) => { const state = imageDecisions[media.id]; return <article key={media.id} className={`overflow-hidden rounded-xl border ${state === "APPROVED" ? "border-emerald-200" : state === "REJECTED" ? "border-rose-200" : "border-slate-200"}`}><div className="relative aspect-[16/10] bg-slate-100"><Image src={media.url} alt={`Submitted property image ${index + 1}`} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" /></div><div className="flex flex-wrap items-center justify-between gap-2 p-3"><span className="text-xs font-bold text-slate-700">Image {index + 1}{media.primary ? " · Cover" : ""}</span><div className="flex gap-2"><button type="button" aria-pressed={state === "APPROVED"} disabled={busy} onClick={() => setImageDecisions((current) => ({ ...current, [media.id]: "APPROVED" }))} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-50 ${state === "APPROVED" ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"}`}><Check size={13} />Approve</button><button type="button" aria-pressed={state === "REJECTED"} disabled={busy} onClick={() => setImageDecisions((current) => ({ ...current, [media.id]: "REJECTED" }))} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-50 ${state === "REJECTED" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-800 hover:bg-rose-100"}`}><X size={13} />Reject</button></div></div></article>; })}</div> : <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">No images were returned for review. Advertisement approval is unavailable until at least one image is present.</p>}
      </section>

      <section aria-labelledby="property-details-title" className="rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="property-details-title" className="text-base font-extrabold text-[#001332]">2. Property details</h2><p className="mt-1 text-xs text-slate-500">Check the listing information, location, terms, and description.</p></div>{detailsDecision && <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${detailsDecision === "APPROVED" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{detailsDecision === "APPROVED" ? "Approved" : "Rejected"}</span>}</div>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3"><div><h3 className="max-w-xl text-lg font-extrabold leading-snug text-[#001332] sm:text-xl">{quote.title}</h3><p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin size={13} />{quote.town}, {quote.city}, {quote.district}</p></div><p className="rounded-xl bg-orange-50 px-3 py-2 text-sm font-extrabold text-[#a04100]">{money(quote.price)}{quote.functionalGroup?.name === "rent" && <span className="ml-1 text-[10px] font-semibold text-slate-500">/mo</span>}</p></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-slate-400">PROPERTY DETAILS</p><p className="mt-1 text-xs font-bold text-[#001332]"><Building2 size={13} className="mr-1.5 inline text-slate-400" />{quote.categoryName} · {quote.nearestLandmark}</p>{quote.distanceToNearestLandmarkInKm != null && <p className="mt-1 text-xs font-semibold text-slate-600">Distance to nearest landmark: {quote.distanceToNearestLandmarkInKm} km</p>}</div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-slate-400">ADVERTISER CONTACT</p>{advertisement.contact?.length ? <ul className="mt-1 space-y-1 text-xs font-bold text-[#001332]">{advertisement.contact.map((item, index) => <li key={`${item.phoneNumber}-${index}`}>{item.phoneNumber}</li>)}</ul> : <p className="mt-1 text-xs font-bold text-slate-500">Contact details unavailable</p>}</div></div>
        <section aria-label="Private exact property location" className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
          <div className="flex items-start gap-2.5">
            <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[#334b72]" />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#334b72]">Private exact property location</p>
              <p className="mt-1 text-xs font-semibold text-slate-700">
                {quote.propertyLocationConsent
                  ? privateLocation
                    ? "The advertiser provided this location with consent. It is not shown on public listings."
                    : "Consent was provided, but exact coordinates are unavailable."
                  : "The advertiser did not provide consent to store an exact location."}
              </p>
              {quote.propertyLocationConsentText && (
                <p className="mt-2 text-xs leading-5 text-slate-600">{quote.propertyLocationConsentText}</p>
              )}
              {quote.propertyLocationConsentVersion && (
                <p className="mt-1 text-[10px] text-slate-500">Consent wording version: {quote.propertyLocationConsentVersion}</p>
              )}
              {privateLocation && (
                <button
                  type="button"
                  onClick={() => void copyPrivateLocation()}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-[#253b60] hover:border-indigo-400"
                >
                  <Copy size={13} aria-hidden="true" />
                  Copy exact location for mapping
                </button>
              )}
              {locationCopyStatus && <p role="status" className="mt-2 text-xs text-slate-600">{locationCopyStatus}</p>}
            </div>
          </div>
        </section>
        {quote.address && <div className="mt-3 rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-slate-400">ADDRESS</p><p className="mt-1 text-xs text-slate-700">{quote.address}</p></div>}
        {features.length > 0 && <div className="mt-4 rounded-xl border border-slate-100 p-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Property features</p><div className="mt-2 flex flex-wrap gap-2">{features.map((feature) => <span key={feature.id} className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{feature.name}{feature.value ? `: ${feature.value}${feature.unit ? ` ${feature.unit}` : ""}` : ""}</span>)}</div></div>}
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-100 p-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Listing goal</p><p className="mt-2 text-sm font-bold capitalize text-[#001332]">{(quote.functionalGroup?.name ?? "rent").replaceAll("_", " ")}</p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Description</p><p className="mt-2 whitespace-pre-line text-xs leading-5 text-slate-600">{quote.description || "No description provided."}</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4"><button type="button" aria-pressed={detailsDecision === "APPROVED"} disabled={busy} onClick={() => setDetailsDecision("APPROVED")} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-50 ${detailsDecision === "APPROVED" ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"}`}><Check size={15} />Approve property details</button><button type="button" aria-pressed={detailsDecision === "REJECTED"} disabled={busy} onClick={() => { setDetailsDecision("REJECTED"); setApprovalConfirmed(false); }} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-50 ${detailsDecision === "REJECTED" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-800 hover:bg-rose-100"}`}><X size={15} />Reject property details</button></div>
      </section>

      <section className={`rounded-2xl border p-4 ${canApprove ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-slate-50"}`}><label className={`flex items-start gap-2.5 text-xs leading-5 ${canApprove ? "cursor-pointer text-slate-700" : "cursor-not-allowed text-slate-500"}`}><input type="checkbox" checked={approvalConfirmed} disabled={!canApprove || busy} onChange={(event) => setApprovalConfirmed(event.target.checked)} className="mt-1 size-4 accent-emerald-600 disabled:cursor-not-allowed" /><span><strong className={`block ${canApprove ? "text-emerald-900" : "text-slate-700"}`}>Approval confirmation (required)</strong>I confirm that I reviewed this advertisement and it complies with LankaSpot&apos;s advertisement rules. {canApprove ? "This confirmation will be recorded when you approve." : "Approve every image and the property details to enable this confirmation."}</span></label></section>

      <section className="border-t border-slate-100 pt-4"><label className="block text-xs font-bold text-slate-600" htmlFor="rejection-reason">Amendment request reason</label><textarea id="rejection-reason" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} rows={3} disabled={canApprove || busy} placeholder={canApprove ? "All sections are approved; no amendment reason is needed." : "Explain what the advertiser needs to amend in the quote"} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-orange-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400" /><div className="mt-3 flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center"><p className="max-w-sm text-xs leading-5 text-slate-500">Rejection is available after at least one image or the property details are marked rejected.</p><div className="flex gap-2"><button type="button" disabled={busy || !hasRejection || !rejectionReason.trim()} onClick={() => setPendingDecision("REJECTED")} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-50 disabled:opacity-50 sm:flex-none"><X size={15} />Reject &amp; request changes</button><button type="button" disabled={busy || !canApprove || !approvalConfirmed} onClick={() => setPendingDecision("APPROVED")} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ff6900] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#e96000] disabled:opacity-50 sm:flex-none"><Check size={15} />Approve ad</button></div></div></section>
    </div>

    {pendingDecision && <div className="fixed inset-0 z-50 grid place-items-center bg-[#001332]/55 p-4" role="presentation"><section role="alertdialog" aria-modal="true" aria-labelledby="review-confirm-title" aria-describedby="review-confirm-description" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><div className={`grid size-11 place-items-center rounded-xl ${pendingDecision === "APPROVED" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{pendingDecision === "APPROVED" ? <ShieldCheck size={21} /> : <X size={21} />}</div><h3 id="review-confirm-title" className="mt-4 text-lg font-extrabold text-[#001332]">Confirm {pendingDecision === "APPROVED" ? "approval" : "rejection"}</h3><p id="review-confirm-description" className="mt-2 text-sm leading-6 text-slate-600">{pendingDecision === "APPROVED" ? "Confirm that all reviewed sections meet LankaSpot's requirements." : "This will reject the advertisement and request the advertiser to amend the quote."}</p><p className="mt-3 max-h-36 overflow-auto whitespace-pre-line rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">Reason and review record: {reason}</p><div className="mt-5 flex justify-end gap-2"><button type="button" disabled={busy} onClick={() => setPendingDecision(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700">Cancel</button><button type="button" disabled={busy} onClick={() => void confirm()} className={`rounded-xl px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50 ${pendingDecision === "APPROVED" ? "bg-emerald-700" : "bg-rose-600"}`}>{busy ? "Submitting…" : `Yes, ${pendingDecision === "APPROVED" ? "approve" : "reject"}`}</button></div></section></div>}
  </>;
}
