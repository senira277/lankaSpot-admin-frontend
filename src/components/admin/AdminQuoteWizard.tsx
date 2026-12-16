"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  useGetAdminFunctionalGroupsQuery,
  useGetAdminPropertyLocationConsentQuery,
} from "@/lib/store/adminCatalogApi";
import {
  useLazyCheckAdminPaymentStatusQuery,
  useLazyGetAdminQuoteWithMediaQuery,
  useLazyGetAdminQuotePlanSelectionQuery,
  useGetAdminAdvertisementTiersQuery,
  useGetAdminSubscriptionPlansQuery,
  useRemoveAdminAdvertMediaMutation,
  useReviewAdminQuoteMutation,
  useSaveAdminPropertyInfoMutation,
  useSelectAdminAdvertPlanMutation,
  useSetAdminPrimaryAdvertMediaMutation,
  useStartAdminPayhereCheckoutMutation,
  useUploadAdminAdvertMediaMutation,
  useValidateAdminDiscountCodeMutation,
  useLazyGetAdminCustomerByEmailQuery,
  type AdminCustomerDetails,
  type AdminCustomerLookupDTO,
  type SaveAdminPropertyInfoRequest,
} from "@/lib/store/adminCreateFlowApi";
import type {
  AppliedDiscount,
  AdminQuoteDTO,
  GetAdvertQuoteResponseData,
  UploadedAdvertMediaDTO,
} from "@/lib/store/adminFlowTypes";
import {
  areFeatureSelectionsValid,
  toFeatureRequest,
} from "@/components/admin-shared/wizard-steps/PropertyDetailsStep";
import { PaymentStep } from "@/components/admin-shared/wizard-steps/PaymentStep";
import { PhotoUploadStep } from "@/components/admin-shared/wizard-steps/PhotoUploadStep";
import { PlanSelectionStep } from "@/components/admin-shared/wizard-steps/PlanSelectionStep";
import { PropertyDetailsStep } from "@/components/admin-shared/wizard-steps/PropertyDetailsStep";
import { buildInvoicePreview } from "@/lib/admin-flow/invoice";
import { startPayherePayment } from "@/lib/admin-flow/payhere";
import { AdminCompleteStep } from "./AdminCompleteStep";
import { AdminCustomerDetailsStep } from "./AdminCustomerDetailsStep";
import { AdminSummaryReviewStep } from "./AdminSummaryReviewStep";
import { AdminWorkflowProgress } from "./AdminWorkflowProgress";

const initialCustomerDetails: AdminCustomerDetails = {
  customerName: "",
  customerEmail: "",
  customerPhoneNumber: ["", ""],
};

function readErrorMessage(
  error: unknown,
  fallback = "We couldn't save this step. Please try again.",
): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;
    if (typeof data === "object" && data !== null) {
      if ("message" in data && typeof data.message === "string") return data.message;
      if ("error" in data && typeof data.error === "string") return data.error;
    }
  }
  return fallback;
}

function requireSuccessfulResponse(
  response: { success: boolean; message: string },
  fallback: string,
) {
  if (!response.success) throw new Error(response.message || fallback);
}

function isValidCustomer(customer: AdminCustomerDetails) {
  const isValidPhone = (phoneNumber: string) => {
    const phoneDigits = phoneNumber.replace(/\D/g, "");
    return phoneDigits.length >= 7 && phoneDigits.length <= 15;
  };
  const hasValidPhone = isValidPhone(customer.customerPhoneNumber[0] ?? "") &&
    customer.customerPhoneNumber.every((phoneNumber) => !phoneNumber.trim() || isValidPhone(phoneNumber));
  return Boolean(
    customer.customerName.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.customerEmail.trim()) &&
      hasValidPhone,
  );
}

function scrollToTop() {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";
  window.scrollTo({ top: 0, behavior });
}

function quoteFromResume(
  quote: AdminQuoteDTO,
  features: GetAdvertQuoteResponseData["features"],
  media: UploadedAdvertMediaDTO[],
  planId?: number,
  tierIds: number[] = [],
): AdQuote {
  return {
    ...initialAdvertQuote,
    quoteRef: quote.quoteRef,
    id: quote.id,
    version: quote.version,
    slug: quote.slug,
    status: quote.status,
    functionalGroup: quote.functionalGroup,
    source: quote.source,
    createdAt: quote.createdAt,
    updatedAt: quote.updatedAt,
    categoryId: quote.categoryId,
    categoryName: quote.categoryName,
    title: quote.title,
    description: quote.description ?? "",
    price: quote.price,
    cityId: quote.cityId,
    city: quote.city,
    districtId: quote.districtId,
    district: quote.district,
    town: quote.town,
    nearestLandmark: quote.nearestLandmark,
    distanceToNearestLandmarkInKm: quote.distanceToNearestLandmarkInKm ?? undefined,
    address: quote.address ?? "",
    propertyLocationConsent: quote.propertyLocationConsent,
    latitude: quote.latitude ?? null,
    longitude: quote.longitude ?? null,
    features: features.map((feature) => ({
      quoteRef: feature.quoteRef ?? quote.quoteRef,
      featureId: feature.id,
      value: feature.value,
    })),
    photos: media
      .filter((item) => item.mediaType === "IMAGE" && item.mediaStatus !== "REJECTED")
      .sort((left, right) => Number(right.primary) - Number(left.primary) || left.sortOrder - right.sortOrder)
      .map((item) => item.url),
    coverImage: quote.coverImage ?? undefined,
    selectedPlanId: planId,
    selectedTierIds: tierIds,
  };
}

export function AdminQuoteWizard() {
  const router = useRouter();
  const [quote, setQuote] = useState<AdQuote>(initialAdvertQuote);
  const [customer, setCustomer] = useState<AdminCustomerDetails>(initialCustomerDetails);
  const [selectedExistingCustomerIndex, setSelectedExistingCustomerIndex] = useState<number | null>(null);
  const skipNextCustomerEmailLookup = useRef(false);
  const [customerLookup, setCustomerLookup] = useState<{
    loading: boolean;
    searchedEmail: string;
    results: AdminCustomerLookupDTO[];
    error: string;
  }>({ loading: false, searchedEmail: "", results: [], error: "" });
  const [customerNoResultPrefix, setCustomerNoResultPrefix] = useState("");
  const [customerValidationAttempted, setCustomerValidationAttempted] = useState(false);
  const [step, setStep] = useState(0);
  const [quoteRef, setQuoteRef] = useState<number | null>(null);
  const [resumeQuoteRef, setResumeQuoteRef] = useState<number | null>(null);
  const [resumeState, setResumeState] = useState<"idle" | "loading" | "error">("idle");
  const [resumeError, setResumeError] = useState("");
  const [resumeAttempt, setResumeAttempt] = useState(0);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [savedMedia, setSavedMedia] = useState<UploadedAdvertMediaDTO[]>([]);
  const [savedPrimaryId, setSavedPrimaryId] = useState<number | null>(null);
  const [advanceError, setAdvanceError] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const [paidOrderId, setPaidOrderId] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const [savePropertyInfo, propertyInfoState] = useSaveAdminPropertyInfoMutation();
  const [uploadMedia, mediaState] = useUploadAdminAdvertMediaMutation();
  const [reviewQuote, reviewState] = useReviewAdminQuoteMutation();
  const [selectPlan, planState] = useSelectAdminAdvertPlanMutation();
  const [removeMedia] = useRemoveAdminAdvertMediaMutation();
  const [setPrimaryMedia] = useSetAdminPrimaryAdvertMediaMutation();
  const [validateDiscountCode] = useValidateAdminDiscountCodeMutation();
  const [startCheckout, checkoutState] = useStartAdminPayhereCheckoutMutation();
  const [checkPaymentStatus] = useLazyCheckAdminPaymentStatusQuery();
  const [lookupCustomer] = useLazyGetAdminCustomerByEmailQuery();
  const [loadQuoteWithMedia] = useLazyGetAdminQuoteWithMediaQuery();
  const [loadPlanSelection] = useLazyGetAdminQuotePlanSelectionQuery();

  useEffect(() => {
    const rawQuoteRef = new URLSearchParams(window.location.search).get("quoteRef");
    if (rawQuoteRef === null) return;
    if (!/^[1-9]\d*$/.test(rawQuoteRef) || !Number.isSafeInteger(Number(rawQuoteRef))) {
      setResumeError("The quote reference in the link is invalid.");
      setResumeState("error");
      return;
    }
    setResumeQuoteRef(Number(rawQuoteRef));
    setResumeState("loading");
    setResumeAttempt(1);
  }, []);

  useEffect(() => {
    if (resumeQuoteRef === null || resumeAttempt === 0 || resumeState !== "loading") return;
    let active = true;
    async function resumeQuote() {
      try {
        const response = await loadQuoteWithMedia(resumeQuoteRef!).unwrap();
        if (!response.success || !response.data?.quote) {
          throw new Error(response.message || "The quote could not be found.");
        }
        const {
          quote: savedQuote,
          media,
          features,
          lastCompletedStep,
          customerDetails,
        } = response.data;
        if (!["IN_COMPLETE", "PENDING_REVIEW"].includes(savedQuote.status)) {
          throw new Error("This quote is not in a resumable state.");
        }

        let selectedPlanId: number | undefined;
        let selectedTierIds: number[] = [];
        if (savedQuote.status === "PENDING_REVIEW") {
          const planResponse = await loadPlanSelection(resumeQuoteRef!).unwrap();
          if (!planResponse.success) {
            throw new Error(planResponse.message || "Saved plan selection could not be loaded.");
          }
          selectedPlanId = planResponse.data?.planId ?? undefined;
          selectedTierIds = planResponse.data?.tierIds ?? [];
        }
        if (!active) return;

        const savedMedia = media ?? [];
        setQuote(quoteFromResume(savedQuote, features ?? [], savedMedia, selectedPlanId, selectedTierIds));
        setQuoteRef(resumeQuoteRef);
        setCustomer(customerDetails);
        setSavedMedia(savedMedia);
        setSavedPrimaryId(savedMedia.find((item) => item.primary)?.id ?? null);
        setPhotoFiles([]);
        setPrimaryIndex(0);
        const completedStep = lastCompletedStep ?? (savedMedia.length > 0 ? 2 : 1);
        const nextStep = Math.min(completedStep + 1, 5);
        setStep(savedQuote.status === "PENDING_REVIEW" ? (selectedPlanId ? 5 : 4) : nextStep);
        setResumeState("idle");
      } catch (error) {
        if (!active) return;
        setResumeError(readErrorMessage(error, "The quote could not be loaded."));
        setResumeState("error");
      }
    }
    void resumeQuote();
    return () => {
      active = false;
    };
  }, [loadPlanSelection, loadQuoteWithMedia, resumeAttempt, resumeQuoteRef, resumeState]);

  useEffect(() => {
    if (skipNextCustomerEmailLookup.current) {
      skipNextCustomerEmailLookup.current = false;
      return;
    }
    const email = customer.customerEmail.trim().toLowerCase();
    setSelectedExistingCustomerIndex(null);
    if (customerNoResultPrefix && email.startsWith(customerNoResultPrefix)) {
      setCustomerLookup({ loading: false, searchedEmail: email, results: [], error: "" });
      return;
    }
    if (customerNoResultPrefix && !email.startsWith(customerNoResultPrefix)) {
      setCustomerNoResultPrefix("");
    }
    setCustomerLookup({ loading: false, searchedEmail: "", results: [], error: "" });
    if (email.length < 3) return;

    let active = true;
    const timer = window.setTimeout(async () => {
      setCustomerLookup({ loading: true, searchedEmail: "", results: [], error: "" });
      try {
        const response = await lookupCustomer(email).unwrap();
        if (!active) return;
        if (!response.success) throw new Error(response.message || "Customer lookup failed.");
        const results = response.data?.customerInfoList ?? [];
        if (results.length === 0) setCustomerNoResultPrefix(email);
        setCustomerLookup({ loading: false, searchedEmail: email, results, error: "" });
      } catch (error) {
        if (!active) return;
        setCustomerLookup({ loading: false, searchedEmail: email, results: [], error: readErrorMessage(error, "Could not search for this account.") });
      }
    }, 500);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [customer.customerEmail, customerNoResultPrefix, lookupCustomer]);

  const { data: categoriesResponse } = useGetAdminCategoriesQuery();
  const { data: districtsResponse } = useGetAdminDistrictsQuery();
  const { data: functionalGroupsResponse, isLoading: functionalGroupsLoading, isError: functionalGroupsError, refetch: refetchFunctionalGroups } =
    useGetAdminFunctionalGroupsQuery();
  const { currentData: consentResponse, isLoading: consentLoading, refetch: refetchConsent } =
    useGetAdminPropertyLocationConsentQuery();
  const functionalGroups = (functionalGroupsResponse?.data?.functionalGroups ?? [])
    .filter((group) => ["rent", "sale", "find_investors"].includes(group.name));
  const hasAllFunctionalGroups = ["rent", "sale", "find_investors"]
    .every((name) => functionalGroups.some((group) => group.name === name));
  const functionalGroupsReady = Boolean(
    functionalGroupsResponse?.success && hasAllFunctionalGroups,
  );
  const propertyLocationConsentWording: PropertyLocationConsentWording | undefined =
    consentResponse?.message.trim() && consentResponse.version.trim()
      ? consentResponse
      : undefined;

  const { data: citiesResponse } = useGetAdminCitiesQuery(quote.districtId ?? 0, {
    skip: !quote.districtId,
  });
  const {
    data: featuresResponse,
    isLoading: featuresLoading,
    isError: featuresError,
    refetch: refetchFeatures,
  } = useGetAdminFeaturesQuery(quote.categoryId ?? 0, {
    skip: !quote.categoryId,
  });

  const {
    data: plansResponse,
    isLoading: plansLoading,
    isError: plansError,
    refetch: refetchPlans,
  } = useGetAdminSubscriptionPlansQuery();
  const {
    data: tiersResponse,
    isLoading: tiersLoading,
    isError: tiersError,
    refetch: refetchTiers,
  } = useGetAdminAdvertisementTiersQuery();

  const availableFeatures = featuresResponse?.data?.features ?? [];
  const propertyFeaturesError = featuresError || featuresResponse?.success === false;
  const plans = useMemo(() => plansResponse?.data?.plans ?? [], [plansResponse]);
  const tiers = useMemo(() => tiersResponse?.data?.tiers ?? [], [tiersResponse]);
  const selectedPlan = plans.find((plan) => plan.id === quote.selectedPlanId);
  const selectedTiers = tiers.filter((tier) => (quote.selectedTierIds ?? []).includes(tier.id));
  const invoicePreview = buildInvoicePreview({
    listingTitle: quote.title,
    quoteRef,
    plan: selectedPlan,
    tiers: selectedTiers,
    discount: appliedDiscount,
  });

  useEffect(() => {
    if (functionalGroupsLoading || quote.functionalGroup) return;
    const rentGroup = functionalGroups.find((group) => group.name === "rent");
    if (rentGroup) setQuote((current) => current.functionalGroup ? current : { ...current, functionalGroup: rentGroup });
  }, [functionalGroups, functionalGroupsLoading, quote.functionalGroup]);

  useEffect(() => {
    const urls = photoFiles.map((file) => URL.createObjectURL(file));
    setPhotoPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [photoFiles]);

  useEffect(() => {
    setQuote((current) => ({ ...current, photos: photoPreviews }));
  }, [photoPreviews]);

  useEffect(() => {
    if (quote.selectedPlanId !== undefined || plansLoading) return;
    const popular = plans.find((plan) => plan.mostPopular);
    if (popular) setQuote((current) => current.selectedPlanId === undefined ? { ...current, selectedPlanId: popular.id } : current);
  }, [plans, plansLoading, quote.selectedPlanId]);

  useEffect(() => {
    const resetRedirecting = (event: PageTransitionEvent) => {
      if (event.persisted) setRedirecting(false);
    };
    window.addEventListener("pageshow", resetRedirecting);
    return () => window.removeEventListener("pageshow", resetRedirecting);
  }, []);

  function goToStep(nextStep: number) {
    setStep(Math.min(6, Math.max(0, nextStep)));
    setAdvanceError("");
    setCheckoutError("");
    scrollToTop();
  }

  function updateQuote(patch: Partial<AdQuote>) {
    setQuote((current) => ({ ...current, ...patch }));
  }

  function addPhotos(files: File[]) {
    setPhotoFiles((current) => [...current, ...files].slice(0, 12));
  }

  function removePhoto(index: number) {
    setPhotoFiles((current) => {
      const next = current.filter((_, fileIndex) => fileIndex !== index);
      setPrimaryIndex((primary) => next.length === 0 || primary === index
        ? 0
        : index < primary ? primary - 1 : primary);
      return next;
    });
  }

  function changeLocalCover(index: number) {
    setPrimaryIndex(index);
    setSavedPrimaryId(null);
  }

  async function removeSavedPhoto(mediaId: number) {
    if (!quoteRef) {
      setAdvanceError("Save the property information before removing saved photos.");
      return;
    }
    setAdvanceError("");
    try {
      const response = await removeMedia({ quoteRef, mediaId }).unwrap();
      requireSuccessfulResponse(response, "The saved photo could not be removed.");
      setSavedMedia((current) => current.map((media) => media.id === mediaId
        ? { ...media, mediaStatus: response.data?.mediaStatus ?? "REQUESTED_DELETION" }
        : media));
    } catch (error) {
      setAdvanceError(readErrorMessage(error));
    }
  }

  async function changeSavedCover(mediaId: number) {
    if (!quoteRef) {
      setAdvanceError("Save the property information before changing the cover photo.");
      return;
    }
    setAdvanceError("");
    try {
      const response = await setPrimaryMedia({ quoteRef, mediaId }).unwrap();
      requireSuccessfulResponse(response, "The cover photo could not be changed.");
      setSavedPrimaryId(mediaId);
      setSavedMedia((current) => current.map((media) => ({ ...media, primary: media.id === mediaId })));
    } catch (error) {
      setAdvanceError(readErrorMessage(error));
    }
  }

  function toggleTier(tierId: number) {
    setQuote((current) => {
      const currentIds = current.selectedTierIds ?? [];
      return {
        ...current,
        selectedTierIds: currentIds.includes(tierId)
          ? currentIds.filter((id) => id !== tierId)
          : [...currentIds, tierId],
      };
    });
  }

  async function applyDiscount(code: string) {
    try {
      const response = await validateDiscountCode({ code }).unwrap();
      requireSuccessfulResponse(response, "This discount code could not be applied.");
      if (!response.data) throw new Error("This discount code could not be applied.");
      setAppliedDiscount({ code: response.data.code, percentage: response.data.discountPercentage });
    } catch (error) {
      throw new Error(readErrorMessage(error, "We couldn’t apply this code. Please try again."));
    }
  }

  function editLocation() {
    goToStep(1);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById("property-location-section")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }));
  }

  async function verifyPayment(orderId: string) {
    setCheckoutError("");
    try {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const response = await checkPaymentStatus(orderId, false).unwrap();
        requireSuccessfulResponse(response, "Payment status could not be verified.");
        if (response.data === true) {
          setPaidOrderId(orderId);
          goToStep(6);
          return;
        }
        if (attempt < 7) await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      setRedirecting(false);
      setCheckoutError("Payment failed or could not be confirmed. Please try again.");
    } catch (error) {
      setRedirecting(false);
      setCheckoutError(readErrorMessage(error, "Unable to verify your payment. Please try again."));
    }
  }

  async function submitCheckout() {
    setCheckoutError("");
    if (!quoteRef || !selectedPlan) {
      setCheckoutError("Please choose an advertising plan before checkout.");
      return;
    }
    try {
      const response = await startCheckout({
        quoteRef,
        discountCode: appliedDiscount?.code,
      }).unwrap();
      requireSuccessfulResponse(response, "Checkout details could not be created.");
      const checkout = response.data;
      if (!checkout) throw new Error("Checkout details were not returned.");
      const orderId = checkout.fields.order_id;
      if (!orderId) throw new Error("The payment order reference was not returned.");
      setRedirecting(true);
      const sandbox = new URL(checkout.actionUrl).hostname === "sandbox.payhere.lk";
      await startPayherePayment(
        { sandbox, fields: checkout.fields },
        {
          onCompleted: (completedOrderId) => {
            setRedirecting(true);
            void verifyPayment(completedOrderId || orderId);
          },
          onDismissed: () => {
            setRedirecting(true);
            void verifyPayment(orderId);
          },
          onError: (message) => {
            setRedirecting(false);
            setCheckoutError(message);
          },
        },
      );
    } catch (error) {
      setRedirecting(false);
      setCheckoutError(readErrorMessage(
        error,
        "We couldn’t start secure checkout. Please try again or contact support.",
      ));
    }
  }

  async function completeCurrentStep() {
    setAdvanceError("");
    try {
      if (step === 0) {
        setCustomerValidationAttempted(true);
        if (selectedExistingCustomerIndex !== null && customerLookup.results.length > selectedExistingCustomerIndex) {
          // The existing account details were copied into the customer form on selection.
        } else if (!isValidCustomer(customer)) {
          throw new Error("Enter a valid customer name, email address, and phone number.");
        }
      } else if (step === 1) {
        if (!quote.functionalGroup || !quote.categoryId || !quote.cityId) {
          throw new Error("Select an intent, property type, and city.");
        }
        const customerFields = {
          customerName: customer.customerName.trim(),
          customerEmail: customer.customerEmail.trim(),
          customerPhoneNumber: customer.customerPhoneNumber.map((phoneNumber) => phoneNumber.trim()).filter(Boolean),
        };
        const payload: SaveAdminPropertyInfoRequest = {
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
          features: toFeatureRequest(availableFeatures, quote.features),
          quoteRef: quoteRef ?? undefined,
          ...customerFields,
        };
        const response = await savePropertyInfo(payload).unwrap();
        requireSuccessfulResponse(response, "Property details could not be saved.");
        if (!response.data?.quoteRef) throw new Error("The quote reference was not returned.");
        setQuoteRef(response.data.quoteRef);
        updateQuote({ quoteRef: response.data.quoteRef });
      } else if (!quoteRef) {
        throw new Error("Complete property information before continuing.");
      } else if (step === 2) {
        if (photoFiles.length > 0) {
          const response = await uploadMedia({
            quoteRef,
            files: photoFiles,
            primaryIndex,
          }).unwrap();
          requireSuccessfulResponse(response, "Property photos could not be uploaded.");
          const returnedMedia = response.data?.media;
          if (!returnedMedia) {
            throw new Error("The server did not return the saved media records.");
          }
          setSavedMedia(returnedMedia);
          if (savedPrimaryId !== null) {
            const primaryResponse = await setPrimaryMedia({ quoteRef, mediaId: savedPrimaryId }).unwrap();
            requireSuccessfulResponse(primaryResponse, "The cover photo could not be changed.");
            setSavedMedia((current) => current.map((media) => ({ ...media, primary: media.id === savedPrimaryId })));
          } else {
            setSavedPrimaryId(returnedMedia.find((media) => media.primary)?.id ?? null);
          }
          setPhotoFiles([]);
          setPrimaryIndex(0);
        }
      } else if (step === 3) {
        const response = await reviewQuote({ quoteRef }).unwrap();
        requireSuccessfulResponse(response, "The quote could not be submitted for review.");
      } else if (step === 4) {
        if (!selectedPlan) throw new Error("Select an advertising plan to continue.");
        const response = await selectPlan({
          quoteRef,
          planId: selectedPlan.id,
          tierIds: selectedTiers.map((tier) => tier.id),
        }).unwrap();
        requireSuccessfulResponse(response, "The advertising plan could not be saved.");
      }
      goToStep(step + 1);
    } catch (error) {
      setAdvanceError(readErrorMessage(error));
    }
  }

  function startNewQuote() {
    setQuote(initialAdvertQuote);
    setCustomer(initialCustomerDetails);
    setSelectedExistingCustomerIndex(null);
    setCustomerLookup({ loading: false, searchedEmail: "", results: [], error: "" });
    setCustomerNoResultPrefix("");
    setQuoteRef(null);
    setResumeQuoteRef(null);
    setResumeState("idle");
    setResumeError("");
    setPhotoFiles([]);
    setSavedMedia([]);
    setSavedPrimaryId(null);
    setPrimaryIndex(0);
    setAppliedDiscount(null);
    setPaidOrderId("");
    setAdvanceError("");
    setCheckoutError("");
    goToStep(0);
    router.replace("/admin/create-quote", { scroll: false });
  }

  const step1Valid =
    Boolean(quote.functionalGroup && quote.categoryId && quote.cityId) &&
    (!quote.propertyLocationConsent ||
      Boolean(propertyLocationConsentWording && hasValidPropertyCoordinates(quote.latitude, quote.longitude))) &&
    quote.title.trim().length > 0 &&
    quote.town.trim().length > 0 &&
    quote.nearestLandmark.trim().length > 0 &&
    quote.price > 0 &&
    !featuresLoading &&
    areFeatureSelectionsValid(availableFeatures, quote.features);
  const activeMediaCount = savedMedia.filter(
    (media) => media.mediaStatus !== "REQUESTED_DELETION" && media.mediaStatus !== "REJECTED",
  ).length;
  const canContinue =
    step === 0
      ? selectedExistingCustomerIndex !== null
        ? customerLookup.results.length > 0
        : isValidCustomer(customer) && !customerLookup.loading && customerLookup.results.length === 0
      : step === 1
        ? step1Valid
        : step === 2
          ? photoFiles.length + activeMediaCount > 0
          : step === 4
            ? Boolean(selectedPlan)
            : true;
  const advancing =
    propertyInfoState.isLoading || mediaState.isLoading || reviewState.isLoading || planState.isLoading;
  const maxAccessibleStep = Math.max(
    step,
    quoteRef !== null ? 2 : 0,
    activeMediaCount > 0 ? 3 : 0,
  );

  return (
    <div className="min-h-screen bg-[#faf9ff] pb-6">
      {step < 6 && resumeState !== "loading" && resumeState !== "error" && (
        <AdminWorkflowProgress
          step={step}
          maxAccessibleStep={maxAccessibleStep}
          onStepSelect={goToStep}
          lockCustomerDetails={quoteRef !== null}
        />
      )}

      <main className="page-width max-w-312 py-7 sm:py-9">
        {resumeState === "loading" ? (
          <section aria-live="polite" aria-busy="true">
            <LocalLoader className="min-h-[60vh]" />
            <p className="sr-only">Loading quote details. Please wait.</p>
          </section>
        ) : resumeState === "error" ? (
          <section role="alert" className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
            <h1 className="text-xl font-extrabold text-[#001332]">Quote could not be resumed</h1>
            <p className="mt-2 text-sm leading-6 text-rose-700">{resumeError}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setResumeError("");
                  setResumeState("loading");
                  setResumeAttempt((attempt) => attempt + 1);
                }}
                className="cursor-pointer bg-[#ff6900] text-white hover:bg-[#e96000]"
              >
                Retry
              </Button>
              <Button type="button" variant="outline" onClick={startNewQuote} className="cursor-pointer">
                Start a new quote
              </Button>
            </div>
          </section>
        ) : advancing ? (
          <section aria-live="polite" aria-busy="true">
            <LocalLoader className="min-h-[60vh]" />
            <p className="sr-only">Saving quote details. Please wait.</p>
          </section>
        ) : (
          <>
            <div className="mb-4 flex min-h-8 justify-end">
              {quoteRef !== null && step < 6 && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">
                    Quote ref: <strong className="text-slate-700">{quoteRef}</strong>
                  </span>
                  <Button type="button" variant="outline" onClick={startNewQuote} className="cursor-pointer text-xs font-bold">
                    Start a new quote
                  </Button>
                </div>
              )}
            </div>

            {advanceError && (
              <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {advanceError}
              </p>
            )}

            {step === 0 && (
              <AdminCustomerDetailsStep
                customer={customer}
                lookup={customerLookup}
                selectedIndex={selectedExistingCustomerIndex}
                validationAttempted={customerValidationAttempted}
                onSelectExisting={(result, index) => {
                  skipNextCustomerEmailLookup.current = true;
                  setCustomer({
                    customerName: result.customerName,
                    customerEmail: result.customerEmail,
                    customerPhoneNumber: [...result.customerPhoneNumber],
                  });
                  setSelectedExistingCustomerIndex(index);
                }}
                onChange={(patch) => {
                  if ("customerEmail" in patch) setSelectedExistingCustomerIndex(null);
                  setCustomer((current) => ({ ...current, ...patch }));
                }}
              />
            )}

            {step === 1 && !functionalGroupsReady && (
              <section aria-live="polite" className="grid min-h-[360px] place-items-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div>
                  {functionalGroupsLoading && <LocalLoader size="sm" className="mx-auto min-h-0 w-8" />}
                  <h1 className="text-xl font-extrabold text-[#001332]">
                    {functionalGroupsLoading ? "Loading listing goals…" : "Listing goals are unavailable"}
                  </h1>
                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    {functionalGroupsLoading
                      ? "We’ll show the property form once the listing goals have loaded."
                      : functionalGroupsError || functionalGroupsResponse?.success === false
                        ? functionalGroupsResponse?.message || "We couldn’t retrieve the listing goals. Try again to continue."
                        : "The listing goals response did not include all required options."}
                  </p>
                  {!functionalGroupsLoading && (
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <Button type="button" onClick={() => void refetchFunctionalGroups()} className="cursor-pointer bg-[#ff6900] text-white hover:bg-[#e96000]">
                        Retry
                      </Button>
                      {quoteRef === null && (
                        <Button type="button" variant="outline" onClick={() => goToStep(0)} className="cursor-pointer">
                          Back to customer details
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {step === 1 && functionalGroupsReady && (
              <PropertyDetailsStep
                quote={quote}
                onChange={updateQuote}
                functionalGroups={functionalGroups}
                categories={categoriesResponse?.data?.categories ?? []}
                districts={districtsResponse?.data?.districts ?? []}
                cities={citiesResponse?.data?.cities ?? []}
                availableFeatures={availableFeatures}
                featuresLoading={featuresLoading}
                featuresError={propertyFeaturesError}
                onRetryFeatures={() => void refetchFeatures()}
                propertyLocationConsentWording={propertyLocationConsentWording}
                propertyLocationConsentLoading={consentLoading}
                onRetryPropertyLocationConsent={() => void refetchConsent()}
              />
            )}

            {step === 2 && (
              <PhotoUploadStep
                files={photoFiles}
                previews={photoPreviews}
                primaryIndex={primaryIndex}
                existingMedia={savedMedia}
                savedPrimaryId={savedPrimaryId}
                onAdd={addPhotos}
                onRemove={removePhoto}
                onPrimaryChange={changeLocalCover}
                onRemoveSaved={removeSavedPhoto}
                onSavedPrimaryChange={changeSavedCover}
              />
            )}

            {step === 3 && (
              <AdminSummaryReviewStep
                quote={quote}
                customer={customer}
                savedMedia={savedMedia}
                photoPreviews={photoPreviews}
                availableFeatures={availableFeatures}
                onEdit={(target) => goToStep(target)}
                onEditLocation={editLocation}
              />
            )}

            {step === 4 && (
              <PlanSelectionStep
                plans={plans}
                plansLoading={plansLoading}
                plansError={plansError || plansResponse?.success === false}
                onRetryPlans={() => void refetchPlans()}
                selectedPlanId={quote.selectedPlanId}
                onSelectPlan={(id) => updateQuote({ selectedPlanId: id })}
                tiers={tiers}
                tiersLoading={tiersLoading}
                tiersError={tiersError || tiersResponse?.success === false}
                onRetryTiers={() => void refetchTiers()}
                selectedTierIds={quote.selectedTierIds ?? []}
                onToggleTier={toggleTier}
                quote={quote}
                appliedDiscount={appliedDiscount}
                onApplyDiscount={applyDiscount}
                onRemoveDiscount={() => setAppliedDiscount(null)}
              />
            )}

            {step === 5 && (
              <PaymentStep
                invoice={invoicePreview}
                error={checkoutError}
                submitting={checkoutState.isLoading || redirecting}
                onContinue={submitCheckout}
              />
            )}

            {step === 6 && <AdminCompleteStep quoteRef={quoteRef} orderId={paidOrderId} />}
          </>
        )}
      </main>

      {step < 5 && !advancing && !(step === 1 && !functionalGroupsReady) && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-5 py-3 shadow-[0_-6px_18px_rgba(0,19,50,.08)] backdrop-blur">
          <div className="mx-auto flex max-w-312 flex-wrap items-center justify-end gap-3">
            {step > 0 && !(step === 1 && quoteRef !== null) && (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back to {["Customer details", "Property info", "Upload photos", "Summary & review", "Choose plan"][step - 1]}
              </button>
            )}
            <Button
              type="button"
              onClick={completeCurrentStep}
              disabled={!canContinue}
              className="cursor-pointer bg-[#ff6900] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#e96000]"
            >
              {step === 0
                ? "Continue to Step 1: Property info"
                : step === 1
                  ? "Continue to Step 2: Upload photos"
                  : step === 2
                    ? `Continue to Step 3: Review (${activeMediaCount + photoFiles.length} photos)`
                    : step === 3
                      ? "Proceed to Step 4: Choose plan"
                      : `Proceed to Step 5: Payment${selectedPlan ? ` · ${Math.round(invoicePreview?.totalPayable ?? 0).toLocaleString("en-LK")} ${selectedPlan.currency}` : ""}`}
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
      {step === 5 && !redirecting && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-5 py-3 shadow-[0_-6px_18px_rgba(0,19,50,.08)] backdrop-blur">
          <div className="mx-auto max-w-312">
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to plans
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
