import type {
  AdQuoteFeatureDTO,
  AdQuoteStatus,
  AdSource,
  CreateAdRequest,
  FunctionalGroupDTO,
} from "@/lib/admin-flow/types";

export type LankaspotResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp?: string;
};

export type SaveAdvertPropertyInfoRequest = CreateAdRequest & {
  quoteRef?: number;
};

export type SaveAdvertPropertyInfoResponse = LankaspotResponse<{
  quoteRef: number;
}>;

export type AdvertMediaStatus =
  | "ACTIVE"
  | "PENDING_REVIEW"
  | "REQUESTED_DELETION"
  | "REJECTED";
export type ReviewerApprovalStatus = "APPROVED" | "REJECTED" | "PENDING_REVIEW";

export type UploadedAdvertMediaDTO = {
  id: number;
  mediaType: "IMAGE" | "VIDEO";
  url: string;
  publicId: string;
  sortOrder: number;
  primary: boolean;
  mediaStatus: AdvertMediaStatus;
  reviewerApprovalStatus?: ReviewerApprovalStatus;
};
export type MediaDefDTO = UploadedAdvertMediaDTO;

export type RemoveAdvertMediaRequest = { quoteRef: number; mediaId: number };
export type RemoveAdvertMediaResponse = LankaspotResponse<{
  quoteRef: number;
  mediaId: number;
  mediaStatus: "REQUESTED_DELETION";
}>;
export type SetPrimaryAdvertMediaRequest = { quoteRef: number; mediaId: number };
export type SetPrimaryAdvertMediaResponse = LankaspotResponse<{
  quoteRef: number;
  mediaId: number;
  primary: boolean;
}>;
export type UploadAdvertMediaRequest = {
  quoteRef: number;
  files: File[];
  primaryIndex: number;
};
export type UploadAdvertMediaResponse = LankaspotResponse<{
  quoteRef: number;
  media: UploadedAdvertMediaDTO[];
}>;
export type ReviewAdvertQuoteRequest = { quoteRef: number };
export type ReviewAdvertQuoteResponse = LankaspotResponse<{ quoteRef: number }>;

export type BillingPeriod = "MONTHLY" | "SIX_MONTHS" | "YEARLY";
export type SubscriptionPlanDTO = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  billingPeriod: BillingPeriod;
  mostPopular: boolean;
};
export type GetSubscriptionPlansResponse = LankaspotResponse<{
  plans: SubscriptionPlanDTO[];
}>;
export type AdvertisementTierDTO = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  price: number;
  durationDays: number;
  mostPopular?: boolean;
};
export type GetAdvertisementTiersResponse = LankaspotResponse<{
  tiers: AdvertisementTierDTO[];
}>;
export type SelectAdvertPlanRequest = {
  quoteRef: number;
  planId: number;
  tierIds: number[];
};
export type SelectAdvertPlanResponse = LankaspotResponse<SelectAdvertPlanRequest>;
export type GetAdvertQuotePlanSelectionResponse = LankaspotResponse<{
  quoteRef: number;
  planId: number | null;
  tierIds: number[];
}>;

export type QuoteDTO = {
  id: number;
  quoteRef: number;
  version: number;
  slug: string;
  status: AdQuoteStatus;
  functionalGroup: FunctionalGroupDTO;
  reviewerApprovalStatus?: ReviewerApprovalStatus;
  source: AdSource;
  createdAt: string;
  updatedAt: string;
  categoryId: number;
  categoryName: string;
  title: string;
  description: string | null;
  price: number;
  cityId: number;
  city: string;
  district: string;
  districtId: number;
  town: string;
  nearestLandmark: string;
  distanceToNearestLandmarkInKm?: number | null;
  address: string | null;
  coverImage: string | null;
};
export type AdminQuoteDTO = QuoteDTO & {
  propertyLocationConsent: boolean;
  latitude?: number | null;
  longitude?: number | null;
};
export type GetAdvertQuoteResponseData = {
  quote: AdminQuoteDTO;
  media: MediaDefDTO[];
  features: AdQuoteFeatureDTO[];
  lastCompletedStep?: number;
  customerDetails: AdminCustomerDetails;
};
export type GetAdvertQuoteResponse = LankaspotResponse<GetAdvertQuoteResponseData>;
export type GetResumeAdvertQuoteResponse = LankaspotResponse<{
  quote: QuoteDTO;
  media: MediaDefDTO[];
  features: AdQuoteFeatureDTO[];
  lastCompletedStep: number | null;
  customerDetails: AdminCustomerDetails;
} | null>;

export type AppliedDiscount = { code: string; percentage: number };
export type ValidateDiscountCodeRequest = { code: string };
export type ValidateDiscountCodeResponse = LankaspotResponse<{
  code: string;
  discountPercentage: number;
}>;
export type PayhereCheckoutRequest = {
  quoteRef: number;
  discountCode?: string;
};
export type PayhereCheckoutResponse = LankaspotResponse<{
  invoiceNumber: string;
  actionUrl: string;
  fields: Record<string, string>;
}>;
export type GetFunctionalGroupsResponse = LankaspotResponse<{
  functionalGroups: FunctionalGroupDTO[];
}>;

export type AdminCustomerDetails = {
  customerName: string;
  customerEmail: string;
  customerPhoneNumber: string[];
};
export type SaveAdminPropertyInfoRequest = SaveAdvertPropertyInfoRequest &
  AdminCustomerDetails;

export type AdminAdvertisementDTO = {
  status: "ACTIVE" | "APPROVED" | "REJECTED" | "PENDING_REVIEW";
  advertisementRef: string;
  needAmendmentPropertyDetails?: boolean;
  needAmendmentMedia?: boolean;
  quote: AdminQuoteDTO;
  media: MediaDefDTO[];
  features: AdQuoteFeatureDTO[];
  contact?: { phoneNumber: string }[];
};
export type GetAdminAdvertisementData = {
  advertisement: AdminAdvertisementDTO;
  reason: string;
};
export type GetAdminAdvertisementResponse =
  | GetAdminAdvertisementData
  | LankaspotResponse<GetAdminAdvertisementData>;
