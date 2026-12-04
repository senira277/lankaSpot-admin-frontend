import { api } from "./api";
import type {
  LankaspotResponse,
  MediaDefDTO,
  QuoteDTO,
  ReviewerApprovalStatus,
} from "./adminFlowTypes";
import type { AdQuoteFeatureDTO } from "@/lib/admin-flow/types";

export type ReviewerContactDTO = { phoneNumber: string };

export type ReviewerAdvertisementSummary = {
  advertisementRef: string;
  title: string;
  reason?: string;
};

export type ReviewerQueueResponse = LankaspotResponse<{
  advertisements: ReviewerAdvertisementSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}>;

export type ReviewerQuoteDTO = QuoteDTO & {
  latitude: number | null;
  longitude: number | null;
  propertyLocationConsent: boolean;
  propertyLocationConsentText: string | null;
  propertyLocationConsentVersion: string | null;
};

export type ReviewerAdvertisementDTO = {
  advertisementRef: string;
  reason?: string;
  quote?: ReviewerQuoteDTO | null;
  media: MediaDefDTO[];
  features: AdQuoteFeatureDTO[];
  contact?: ReviewerContactDTO[] | null;
};

export const REVIEWER_MAX_IMAGES = 6;
export type ReviewerSectionDecision = "APPROVED" | "REJECTED";

export type ReviewerAdvertisementResponse = LankaspotResponse<ReviewerAdvertisementDTO>;

export type ReviewerConfirmationRequest = {
  advertisementRef: string;
  status: "APPROVED" | "REJECTED";
  reason: string;
  /** Per-media status keyed by each backend media ID. */
  media: Array<{ id: number; reviewerApprovalStatus: ReviewerApprovalStatus }>;
  /** Review result for the property details section. */
  quote: { reviewerApprovalStatus: ReviewerApprovalStatus };
};

export type ReviewerConfirmationResponse = LankaspotResponse<{
  advertisementRef: string;
  status: "APPROVED" | "REJECTED";
  reason: string;
}>;

export const reviewerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getReviewerQueue: builder.query<ReviewerQueueResponse, { page: number; size: number }>({
      query: ({ page, size }) => ({
        url: "/reviewer/get-review-queue",
        params: { page, size },
      }),
      providesTags: ["Reviewer"],
    }),
    getReviewerResubmitQueue: builder.query<ReviewerQueueResponse, { page: number; size: number }>({
      query: ({ page, size }) => ({
        url: "/reviewer/get-review-resubmit-queue",
        params: { page, size },
      }),
      providesTags: ["Reviewer"],
    }),
    getReviewerAdvertisement: builder.query<ReviewerAdvertisementResponse, string>({
      query: (advertisementRef) => ({
        url: "/reviewer/get-advertisement-for-review",
        params: { advertisementRef },
      }),
    }),
    reviewerConfirmation: builder.mutation<ReviewerConfirmationResponse, ReviewerConfirmationRequest>({
      query: (body) => ({
        url: "/reviewer/reviewer-confirmation",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Reviewer"],
    }),
  }),
});

export const {
  useGetReviewerQueueQuery,
  useGetReviewerResubmitQueueQuery,
  useLazyGetReviewerAdvertisementQuery,
  useReviewerConfirmationMutation,
} = reviewerApi;
