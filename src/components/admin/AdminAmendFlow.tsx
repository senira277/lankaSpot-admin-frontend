"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LocalLoader } from "@/components/ui/Loader";
import { initialAdvertQuote } from "@/data/adminQuote";
import {
  getPropertyLocationRequestFields,
  hasValidPropertyCoordinates,
} from "@/lib/admin-flow/propertyLocation";
import type { PropertyLocationConsentWording } from "@/lib/admin-flow/propertyLocation";
import type { AdQuote } from "@/lib/admin-flow/types";
import {
  useGetAdminCategoriesQuery,
  useGetAdminCitiesQuery,
  useGetAdminDistrictsQuery,
  useGetAdminFeaturesQuery,
  useGetAdminPropertyLocationConsentQuery,
} from "@/lib/store/adminCatalogApi";
import {
  useAmendAdminPropertyDetailsMutation,
  useClearAdminAmendmentPrimaryMediaMutation,
  useLazyGetAdminAdvertisementQuery,
  useRemoveAdminAmendmentMediaMutation,
  useSetAdminAmendmentPrimaryMediaMutation,
  useSubmitAdminAmendmentsMutation,
  useUploadAdminAmendmentMediaMutation,
} from "@/lib/store/adminAmendFlowApi";
import type {
  AdminQuoteDTO,
  SaveAdvertPropertyInfoRequest,
  UploadedAdvertMediaDTO,
} from "@/lib/store/adminFlowTypes";
import { AdminHeader } from "./AdminHeader";
import { PhotoUploadStep } from "../admin-shared/wizard-steps/PhotoUploadStep";
import { PropertyDetailsStep, toFeatureRequest } from "../admin-shared/wizard-steps/PropertyDetailsStep";

function readErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  const data = (error as { data?: { message?: string; error?: string } } | undefined)?.data;
  return data?.message ?? data?.error ?? "We couldn’t save your changes. Please try again.";
}

function requireSuccessfulResponse(
  response: { success: boolean; message: string },
  fallback: string,
) {
  if (!response.success) throw new Error(response.message || fallback);
}

function quoteToForm(source: AdminQuoteDTO): AdQuote {
  return {
    ...initialAdvertQuote,
    quoteRef: Number(source.quoteRef),
    id: source.id,
    version: source.version,
    slug: source.slug,
    status: source.status,
    functionalGroup: source.functionalGroup,
    source: source.source,
    categoryId: source.categoryId,
    categoryName: source.categoryName,
    title: source.title,
    description: source.description ?? "",
    price: source.price,
    cityId: source.cityId,
    city: source.city,
    districtId: source.districtId,
    district: source.district,
    town: source.town,
    nearestLandmark: source.nearestLandmark,
    distanceToNearestLandmarkInKm: source.distanceToNearestLandmarkInKm ?? undefined,
    address: source.address ?? "",
    propertyLocationConsent: source.propertyLocationConsent,
    coverImage: source.coverImage ?? undefined,
    features: [],
  };
}

function propertyFormSignature(quote: AdQuote): string {
  return JSON.stringify({
    functionalGroup: quote.functionalGroup ?? null,
    categoryId: quote.categoryId ?? null,
    title: quote.title,
    description: quote.description ?? "",
    price: quote.price,
    cityId: quote.cityId ?? null,
    town: quote.town,
    nearestLandmark: quote.nearestLandmark,
    distanceToNearestLandmarkInKm: quote.distanceToNearestLandmarkInKm ?? null,
    address: quote.address ?? "",
    propertyLocationConsent: quote.propertyLocationConsent,
    latitude: quote.latitude ?? null,
    longitude: quote.longitude ?? null,
    features: [...quote.features]
      .map(({ featureId, value }) => ({ featureId, value: value ?? null }))
      .sort((a, b) => a.featureId - b.featureId),
  });
}

function mediaFormSignature(
  media: UploadedAdvertMediaDTO[],
  savedPrimaryId: number | null,
  files: File[],
): string {
  return JSON.stringify({
    media: media
      .map((item) => ({
        id: item.id,
        mediaStatus: item.mediaStatus,
        reviewerApprovalStatus: item.reviewerApprovalStatus ?? null,
        primary: savedPrimaryId === null ? item.primary : item.id === savedPrimaryId,
      }))
      .sort((a, b) => a.id - b.id),
    files: files.map((file) => ({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
      type: file.type,
    })),
  });
}

function isEligibleCoverMedia(media: UploadedAdvertMediaDTO): boolean {
  return media.mediaStatus !== "REJECTED" &&
    media.mediaStatus !== "REQUESTED_DELETION" &&
    media.reviewerApprovalStatus !== "REJECTED";
}

type AmendmentMediaNode = {
  media: UploadedAdvertMediaDTO | null;
  file: File | null;
  next: AmendmentMediaNode | null;
};

function createMediaList(
  media: UploadedAdvertMediaDTO[],
  files: File[] = [],
): AmendmentMediaNode | null {
  const nodes: AmendmentMediaNode[] = [
    ...media.map((item) => ({ media: item, file: null, next: null })),
    ...files.map((file) => ({ media: null, file, next: null })),
  ];
  nodes.forEach((node, index) => {
    node.next = nodes[index + 1] ?? null;
  });
  return nodes[0] ?? null;
}

function getMediaNodeAtIndex(
  head: AmendmentMediaNode | null,
  index: number,
): AmendmentMediaNode | null {
  let node = head;
  for (let currentIndex = 0; node && currentIndex < index; currentIndex += 1) {
    node = node.next;
  }
  return node;
}

function getDisplayReason(reason?: string): string {
  return (reason ?? "")
    .replace(/\s*Media review:[\s\S]*$/i, "")
    .trim();
}

export function AdminAmendFlow({
  advertisementRef,
  requestedFlags,
}: {
  advertisementRef: string | null;
  requestedFlags: { property: boolean; media: boolean };
}) {
  const router = useRouter();
  const [step, setStep] = useState<"property" | "media">("property");
  const [quote, setQuote] = useState<AdQuote>(initialAdvertQuote);
  const [savedMedia, setSavedMedia] = useState<UploadedAdvertMediaDTO[]>([]);
  const [mediaList, setMediaList] = useState<AmendmentMediaNode | null>(null);
  const [savedPrimaryId, setSavedPrimaryId] = useState<number | null>(null);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [error, setError] = useState("");
  const [initialPropertySignature, setInitialPropertySignature] = useState<string | null>(null);
  const [initialMediaSignature, setInitialMediaSignature] = useState<string | null>(null);

  const [loadAdvertisement, {
    currentData: response,
    isLoading,
    isFetching,
    isError,
  }] = useLazyGetAdminAdvertisementQuery();
  useEffect(() => {
    if (advertisementRef) void loadAdvertisement(advertisementRef);
  }, [advertisementRef, loadAdvertisement]);
  const responseData = response && "success" in response ? response.data : response;
  const advertisement = responseData?.advertisement;
  const amendmentReason = getDisplayReason(responseData?.reason);
  const quoteRef = Number(advertisement?.quote?.quoteRef);
  // The detailed advertisement response carries the reviewer decision on each
  // section. Prefer those decisions over dashboard/query flags, which may be
  // stale or absent when the amendment page is opened directly.
  const propertyReviewerStatus = advertisement?.quote?.reviewerApprovalStatus;
  const needsProperty = propertyReviewerStatus !== undefined
    ? propertyReviewerStatus === "REJECTED"
    : Boolean(advertisement?.needAmendmentPropertyDetails ?? requestedFlags.property);
  const mediaReviewerStatuses = advertisement?.media
    .map((item) => item.reviewerApprovalStatus)
    .filter((status): status is NonNullable<typeof status> => status !== undefined) ?? [];
  const needsMedia = mediaReviewerStatuses.length > 0
    ? mediaReviewerStatuses.includes("REJECTED")
    : Boolean(advertisement?.needAmendmentMedia ?? requestedFlags.media);

  const [amendProperty, propertyState] = useAmendAdminPropertyDetailsMutation();
  const [uploadMedia, mediaState] = useUploadAdminAmendmentMediaMutation();
  const [removeMedia] = useRemoveAdminAmendmentMediaMutation();
  const [setPrimaryMedia] = useSetAdminAmendmentPrimaryMediaMutation();
  const [clearPrimaryMedia] = useClearAdminAmendmentPrimaryMediaMutation();
  const [submitAmendments, submitState] = useSubmitAdminAmendmentsMutation();

  const {
    data: categoriesResponse,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useGetAdminCategoriesQuery();
  const {
    data: districtsResponse,
    isError: districtsError,
    refetch: refetchDistricts,
  } = useGetAdminDistrictsQuery();
  const {
    currentData: propertyLocationConsentResponse,
    isLoading: propertyLocationConsentLoading,
    refetch: refetchPropertyLocationConsent,
  } = useGetAdminPropertyLocationConsentQuery();
  const propertyLocationConsentWording: PropertyLocationConsentWording | undefined =
    propertyLocationConsentResponse?.message?.trim() &&
    propertyLocationConsentResponse.version?.trim()
      ? propertyLocationConsentResponse
      : undefined;
  const {
    data: citiesResponse,
    isError: citiesError,
    refetch: refetchCities,
  } = useGetAdminCitiesQuery(quote.districtId ?? 0, { skip: !quote.districtId });
  const {
    data: featuresResponse,
    isLoading: featuresLoading,
    isError: featuresQueryError,
    refetch: refetchFeatures,
  } = useGetAdminFeaturesQuery(quote.categoryId ?? 0, { skip: !quote.categoryId });
  const categories = categoriesResponse?.data?.categories ?? [];
  const districts = districtsResponse?.data?.districts ?? [];
  const cities = citiesResponse?.data?.cities ?? [];
  const features = featuresResponse?.data?.features ?? [];
  const propertyCatalogError =
    categoriesError ||
    districtsError ||
    Boolean(categoriesResponse && !categoriesResponse.success) ||
    Boolean(districtsResponse && !districtsResponse.success) ||
    (Boolean(quote.districtId) &&
      (citiesError || Boolean(citiesResponse && !citiesResponse.success)));
  const featuresError =
    featuresQueryError || Boolean(featuresResponse && !featuresResponse.success);

  useEffect(() => {
    if (!advertisement) return;
    const nextQuote = quoteToForm(advertisement.quote);
    nextQuote.features = (advertisement.features ?? []).map((item) => ({
      featureId: item.id,
      value: item.value,
    }));
    setInitialPropertySignature(propertyFormSignature(nextQuote));
    setQuote(nextQuote);
    const media = (advertisement.media ?? []) as UploadedAdvertMediaDTO[];
    const primaryMediaId =
      media.find((item) => item.primary && isEligibleCoverMedia(item))?.id ??
      media.find(isEligibleCoverMedia)?.id ??
      null;
    setInitialMediaSignature(mediaFormSignature(media, primaryMediaId, []));
    setSavedMedia(media);
    setMediaList(createMediaList(media));
    setSavedPrimaryId(primaryMediaId);
    const initialPrimaryIndex = media.findIndex((item) => item.id === primaryMediaId);
    setSelectedMediaIndex(initialPrimaryIndex >= 0 ? initialPrimaryIndex : 0);
    setStep(needsProperty ? "property" : "media");
  }, [advertisement, needsProperty]);

  useEffect(() => {
    const previews = photoFiles.map((file) => URL.createObjectURL(file));
    setPhotoPreviews(previews);
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [photoFiles]);

  function updateQuote(patch: Partial<AdQuote>) {
    setQuote((current) => ({ ...current, ...patch }));
  }

  async function savePropertyDetails() {
    if (!quote.functionalGroup || !quote.categoryId || !quote.cityId || !quoteRef) throw new Error("Advertisement property details are incomplete.");
    const payload: SaveAdvertPropertyInfoRequest = {
      functionalGroup: quote.functionalGroup,
      categoryId: quote.categoryId,
      title: quote.title.trim(),
      description: quote.description?.trim() || undefined,
      price: quote.price,
      cityId: quote.cityId,
      town: quote.town.trim(),
      nearestLandmark: quote.nearestLandmark.trim(),
      distanceToNearestLandmarkInKm: quote.distanceToNearestLandmarkInKm ?? null,
      address: quote.address?.trim() || undefined,
      ...getPropertyLocationRequestFields(quote, propertyLocationConsentWording),
      features: toFeatureRequest(features, quote.features),
      quoteRef,
    };
    const response = await amendProperty(payload).unwrap();
    requireSuccessfulResponse(response, "Property details could not be saved.");
    if (!response.data?.quoteRef) {
      throw new Error("The updated quote reference was not returned.");
    }
  }

  async function saveMediaChanges() {
    if (!quoteRef) throw new Error("The advertisement quote reference is missing.");
    if (photoFiles.length > 0) {
      if (!getMediaNodeAtIndex(mediaList, selectedMediaIndex)) {
        throw new Error("The selected cover image is no longer available.");
      }
      const result = await uploadMedia({ quoteRef, files: photoFiles, primaryIndex }).unwrap();
      requireSuccessfulResponse(result, "The replacement photos could not be uploaded.");
      const returnedMedia = result.data?.media;
      if (!returnedMedia) throw new Error("The uploaded media records were not returned.");
      // Rebuild the linked list with server records before resolving the
      // selected gallery index, so every node now has its persisted media ID.
      const mergedMedia = new Map(savedMedia.map((item) => [item.id, item]));
      returnedMedia.forEach((item) => mergedMedia.set(item.id, item));
      const rebuiltMedia = [...mergedMedia.values()];
      const rebuiltList = createMediaList(rebuiltMedia);
      setMediaList(rebuiltList);
      const selectedNode = getMediaNodeAtIndex(rebuiltList, selectedMediaIndex);
      const chosenPrimaryId = selectedNode?.media?.id ?? null;
      if (selectedMediaIndex >= 0 && !chosenPrimaryId) {
        throw new Error("The selected cover image ID was not returned.");
      }

      if (chosenPrimaryId !== null) {
        const clearResponse = await clearPrimaryMedia({ quoteRef }).unwrap();
        requireSuccessfulResponse(clearResponse, "The cover photo could not be cleared.");
        const primaryResponse = await setPrimaryMedia({ quoteRef, mediaId: chosenPrimaryId }).unwrap();
        requireSuccessfulResponse(primaryResponse, "The cover photo could not be changed.");
        setSavedPrimaryId(chosenPrimaryId);
      }

      // Keep both existing media and the server-returned uploaded media in state.
      const nextSavedMedia = [...mergedMedia.values()].map((item) => ({
        ...item,
        primary: chosenPrimaryId !== null && chosenPrimaryId === item.id,
      }));
      setSavedMedia(nextSavedMedia);
      setMediaList(createMediaList(nextSavedMedia));
      setPhotoFiles([]);
      setPrimaryIndex(0);
    }
  }

  async function handleContinue() {
    setError("");
    try {
      if (step === "property") {
        if (!propertyChanged) return;
        await savePropertyDetails();
        if (needsMedia) {
          setStep("media");
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      } else {
        if (!mediaChanged) return;
        await saveMediaChanges();
      }
      const response = await submitAmendments({ quoteRef }).unwrap();
      requireSuccessfulResponse(response, "The amendments could not be submitted.");
      if (!response.data?.quoteRef) {
        throw new Error("The amendment submission reference was not returned.");
      }
      router.push("/admin?amendmentsSubmitted=1");
    } catch (cause) {
      setError(readErrorMessage(cause));
    }
  }

  async function removeSavedMedia(mediaId: number) {
    if (!quoteRef) return;
    setError("");
    try {
      const result = await removeMedia({ quoteRef, mediaId }).unwrap();
      requireSuccessfulResponse(result, "The saved photo could not be removed.");
      if (!result.data) throw new Error("The media removal result was not returned.");
      const { mediaStatus } = result.data;
      const next = savedMedia.map((item) => item.id === mediaId
        ? { ...item, mediaStatus }
        : item);
      setSavedMedia(next);
      setMediaList(createMediaList(next, photoFiles));
    } catch (cause) { setError(readErrorMessage(cause)); }
  }

  async function changeSavedPrimary(mediaId: number) {
    if (!quoteRef) return;
    setError("");
    try {
      const clearResponse = await clearPrimaryMedia({ quoteRef }).unwrap();
      requireSuccessfulResponse(clearResponse, "The current cover photo could not be cleared.");
      const primaryResponse = await setPrimaryMedia({ quoteRef, mediaId }).unwrap();
      requireSuccessfulResponse(primaryResponse, "The cover photo could not be changed.");
      setSavedPrimaryId(mediaId);
      setSelectedMediaIndex(savedMedia.findIndex((item) => item.id === mediaId));
      const next = savedMedia.map((item) => ({ ...item, primary: item.id === mediaId }));
      setSavedMedia(next);
      setMediaList(createMediaList(next, photoFiles));
    } catch (cause) { setError(readErrorMessage(cause)); }
  }

  function removeNewPhoto(index: number) {
    const nextFiles = photoFiles.filter((_, itemIndex) => itemIndex !== index);
    setPhotoFiles(nextFiles);
    setMediaList(createMediaList(savedMedia, nextFiles));
    const nextLength = Math.max(0, photoFiles.length - 1);
    setPrimaryIndex((currentPrimary) => {
      if (nextLength === 0) return 0;
      if (index < currentPrimary) return currentPrimary - 1;
      if (index === currentPrimary) return Math.min(index, nextLength - 1);
      return currentPrimary;
    });
    if (savedPrimaryId === null) {
      const removedListIndex = savedMedia.length + index;
      setSelectedMediaIndex((selected) => selected === removedListIndex
        ? Math.max(0, removedListIndex - (nextFiles.length > 0 ? 1 : 0))
        : selected > removedListIndex ? selected - 1 : selected);
    }
  }

  function addNewPhotos(files: File[]) {
    const nextFiles = [...photoFiles, ...files];
    setPhotoFiles(nextFiles);
    setMediaList(createMediaList(savedMedia, nextFiles));
  }

  const busy = propertyState.isLoading || mediaState.isLoading || submitState.isLoading;
  const propertyChanged = initialPropertySignature !== null &&
    propertyFormSignature(quote) !== initialPropertySignature;
  const mediaChanged = initialMediaSignature !== null &&
    mediaFormSignature(savedMedia, savedPrimaryId, photoFiles) !== initialMediaSignature;
  const activeMediaCount = savedMedia.filter((media) => media.mediaStatus !== "REQUESTED_DELETION" && media.mediaStatus !== "REJECTED").length + photoFiles.length;

  return (
    <div className="min-h-screen bg-[#faf9ff] pb-8">
      <AdminHeader wizard />
      <main className="page-width py-6 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <button type="button" onClick={() => router.push("/admin")} className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#001332]">
            <ArrowLeft size={14} /> Back to admin hub
          </button>
          <div className="mb-5">
            <h1 className="text-2xl font-extrabold text-[#001332] sm:text-3xl">Advertisement amendment</h1>
          </div>

          {!advertisementRef ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">The advertisement reference is missing. Return to the admin hub and enter an advertisement reference.</div>
          ) : (isLoading || isFetching) && !advertisement ? (
            <LocalLoader className="min-h-64 rounded-2xl border border-slate-200 bg-white" />
          ) : isError || !advertisement ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">Could not load this advertisement. Return to the admin hub and verify the reference.</div>
          ) : advertisement.quote?.status !== "REQUESTED_CHANGES" ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"><h2 className="font-extrabold">Amendment unavailable</h2><p className="mt-2 leading-6">This advertisement is not currently authorized for amendment.</p><button type="button" onClick={() => router.push("/admin")} className="mt-3 font-bold underline">Return to admin hub</button></div>
          ) : !needsProperty && !needsMedia ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">This advertisement has no requested amendments. <button type="button" onClick={() => router.push("/admin")} className="font-bold text-[#a04100] underline">Return to admin hub</button></div>
          ) : (
            <>
              {needsProperty && needsMedia && (
                <ol aria-label="Amendment progress" className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6">
                  <li aria-current={step === "property" ? "step" : undefined} className="flex items-center gap-3">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold ${step === "media" ? "bg-emerald-100 text-emerald-700" : "bg-[#001332] text-white ring-4 ring-indigo-100"}`}>
                      {step === "media" ? "✓" : "1"}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9px] font-extrabold uppercase tracking-wide text-slate-400">Step 1</span>
                      <span className={`block truncate text-xs font-extrabold sm:text-sm ${step === "property" ? "text-[#001332]" : "text-emerald-700"}`}>Property details</span>
                    </span>
                  </li>
                  <span aria-hidden="true" className={`mx-3 h-1 w-8 rounded-full sm:mx-6 sm:w-16 ${step === "media" ? "bg-emerald-400" : "bg-slate-200"}`} />
                  <li aria-current={step === "media" ? "step" : undefined} className="flex items-center justify-end gap-3 text-right">
                    <span className="min-w-0">
                      <span className={`block text-[9px] font-extrabold uppercase tracking-wide ${step === "media" ? "text-[#a04100]" : "text-slate-400"}`}>Step 2</span>
                      <span className={`block truncate text-xs font-extrabold sm:text-sm ${step === "media" ? "text-[#001332]" : "text-slate-400"}`}>Photos &amp; media</span>
                    </span>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold ${step === "media" ? "bg-[#ff6900] text-white ring-4 ring-orange-100" : "bg-slate-100 text-slate-400"}`}>2</span>
                  </li>
                </ol>
              )}
              <section aria-labelledby="amendment-reason-title" className="mb-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 sm:p-5">
                <h2 id="amendment-reason-title" className="text-sm font-extrabold text-[#8a3a00]">Reviewer Rejected {step === "property" ? "Details" : "Media"} of this advertisement.</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">Reason: {amendmentReason || "No reason was provided."}</p>
              </section>
              {step === "property" && needsProperty && propertyCatalogError ? (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                  <p>Property categories, districts, or cities could not be loaded.</p>
                  <button
                    type="button"
                    onClick={() => {
                      void refetchCategories();
                      void refetchDistricts();
                      if (quote.districtId) void refetchCities();
                    }}
                    className="mt-3 cursor-pointer font-bold underline"
                  >
                    Retry catalog loading
                  </button>
                </div>
              ) : step === "property" && needsProperty ? (
                <PropertyDetailsStep
                  mode="amend"
                  quote={quote}
                  onChange={updateQuote}
                  categories={categories}
                  districts={districts}
                  cities={cities}
                  availableFeatures={features}
                  featuresLoading={featuresLoading}
                  featuresError={featuresError}
                  onRetryFeatures={() => void refetchFeatures()}
                  propertyLocationConsentWording={propertyLocationConsentWording}
                  propertyLocationConsentLoading={propertyLocationConsentLoading}
                  onRetryPropertyLocationConsent={() => void refetchPropertyLocationConsent()}
                />
              ) : null}
              {step === "media" && needsMedia && (
                <PhotoUploadStep mode="amend" files={photoFiles} previews={photoPreviews} primaryIndex={primaryIndex} existingMedia={savedMedia} savedPrimaryId={savedPrimaryId} onAdd={addNewPhotos} onRemove={removeNewPhoto} onPrimaryChange={(index) => { setPrimaryIndex(index); setSelectedMediaIndex(savedMedia.length + index); setSavedPrimaryId(null); setSavedMedia((current) => current.map((item) => ({ ...item, primary: false }))); }} onRemoveSaved={(id) => void removeSavedMedia(id)} onSavedPrimaryChange={(id) => void changeSavedPrimary(id)} />
              )}
              {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
              <div className="mt-5 flex items-center justify-end rounded-2xl border border-slate-200 bg-white p-3">
                <Button type="button" onClick={() => void handleContinue()} disabled={busy || (step === "property" ? !propertyChanged || (quote.propertyLocationConsent && (!propertyLocationConsentWording || !hasValidPropertyCoordinates(quote.latitude, quote.longitude))) : !mediaChanged || activeMediaCount === 0)} className="bg-[#ff6900] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#e96000]">
                  {busy ? "Saving…" : step === "property" && needsMedia ? "Next" : "Submit changes"}
                  {!busy && <ArrowRight size={14} className="ml-2" />}
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
