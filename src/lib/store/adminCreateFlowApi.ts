import { api } from "./api";
import type {
  GetAdvertisementTiersResponse,
  GetAdvertQuotePlanSelectionResponse,
  GetAdvertQuoteResponse,
  GetResumeAdvertQuoteResponse,
  GetSubscriptionPlansResponse,
  LankaspotResponse,
  PayhereCheckoutRequest,
  PayhereCheckoutResponse,
  RemoveAdvertMediaRequest,
  RemoveAdvertMediaResponse,
  ReviewAdvertQuoteRequest,
  ReviewAdvertQuoteResponse,
  SaveAdvertPropertyInfoResponse,
  SelectAdvertPlanRequest,
  SelectAdvertPlanResponse,
  SetPrimaryAdvertMediaRequest,
  SetPrimaryAdvertMediaResponse,
  UploadAdvertMediaRequest,
  UploadAdvertMediaResponse,
  ValidateDiscountCodeRequest,
  ValidateDiscountCodeResponse,
  SaveAdminPropertyInfoRequest,
} from "./adminFlowTypes";

export type { AdminCustomerDetails, SaveAdminPropertyInfoRequest } from "./adminFlowTypes";

export type AdminCustomerLookupDTO = {
  customerName: string;
  customerEmail: string;
  customerPhoneNumber: string[];
};
export type AdminCustomerLookupResponse = LankaspotResponse<{
  customerInfoList: AdminCustomerLookupDTO[];
}>;

export const adminCreateFlowApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminCustomerByEmail: builder.query<AdminCustomerLookupResponse, string>({
      query: (email) => ({
        url: "/admin/get-customer-by-email",
        params: { email },
      }),
    }),
    checkAdminPaymentStatus: builder.query<LankaspotResponse<boolean>, string>({
      query: (orderId) => ({
        url: `/admin/check-payment-status/${encodeURIComponent(orderId)}`,
        method: "GET",
      }),
    }),

    startAdminPayhereCheckout: builder.mutation<
      PayhereCheckoutResponse,
      PayhereCheckoutRequest
    >({
      query: (body) => ({
        url: "/admin/register-payment",
        method: "POST",
        body,
      }),
    }),

    validateAdminDiscountCode: builder.mutation<
      ValidateDiscountCodeResponse,
      ValidateDiscountCodeRequest
    >({
      query: (body) => ({
        url: "/admin/validate-discount-code",
        method: "POST",
        body,
      }),
    }),

    saveAdminPropertyInfo: builder.mutation<
      SaveAdvertPropertyInfoResponse,
      SaveAdminPropertyInfoRequest
    >({
      query: (body) => ({
        url: "/admin/save-property-info",
        method: "POST",
        body,
      }),
    }),

    getAdminQuoteWithMedia: builder.query<GetAdvertQuoteResponse, number>({
      query: (quoteRef) => ({
        url: "/admin/get-quote-with-media",
        params: { quoteRef },
      }),
    }),

    getAdminResumeQuote: builder.query<GetResumeAdvertQuoteResponse, number>({
      query: (quoteRef) => ({
        url: "/admin/get-resume-quote",
        params: { quoteRef },
      }),
    }),

    uploadAdminAdvertMedia: builder.mutation<
      UploadAdvertMediaResponse,
      UploadAdvertMediaRequest
    >({
      query: ({ quoteRef, files, primaryIndex }) => {
        const body = new FormData();
        body.set("quoteRef", String(quoteRef));
        body.set("primaryIndex", String(primaryIndex));
        files.forEach((file) => body.append("photos", file));
        return { url: "/admin/upload-media", method: "POST", body };
      },
    }),

    setAdminPrimaryAdvertMedia: builder.mutation<
      SetPrimaryAdvertMediaResponse,
      SetPrimaryAdvertMediaRequest
    >({
      query: ({ quoteRef, mediaId }) => ({
        url: "/admin/media/change-primary",
        method: "PATCH",
        body: { quoteRef, mediaId },
      }),
    }),

    removeAdminAdvertMedia: builder.mutation<
      RemoveAdvertMediaResponse,
      RemoveAdvertMediaRequest
    >({
      query: ({ quoteRef, mediaId }) => ({
        url: "/admin/remove-media",
        method: "DELETE",
        params: { quoteRef, mediaId },
      }),
    }),

    reviewAdminQuote: builder.mutation<
      ReviewAdvertQuoteResponse,
      ReviewAdvertQuoteRequest
    >({
      query: (body) => ({
        url: "/admin/review-quote",
        method: "POST",
        body,
      }),
    }),

    getAdminSubscriptionPlans: builder.query<GetSubscriptionPlansResponse, void>({
      query: () => ({ url: "/admin/get-subscription-plans" }),
    }),

    getAdminAdvertisementTiers: builder.query<GetAdvertisementTiersResponse, void>({
      query: () => ({ url: "/admin/get-advertisement-tiers" }),
    }),

    getAdminQuotePlanSelection: builder.query<
      GetAdvertQuotePlanSelectionResponse,
      number
    >({
      query: (quoteRef) => ({
        url: "/admin/get-quote-plan-selection",
        params: { quoteRef },
      }),
    }),

    selectAdminAdvertPlan: builder.mutation<
      SelectAdvertPlanResponse,
      SelectAdvertPlanRequest
    >({
      query: (body) => ({
        url: "/admin/plan",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useLazyGetAdminCustomerByEmailQuery,
  useLazyCheckAdminPaymentStatusQuery,
  useLazyGetAdminQuoteWithMediaQuery,
  useStartAdminPayhereCheckoutMutation,
  useValidateAdminDiscountCodeMutation,
  useSaveAdminPropertyInfoMutation,
  useGetAdminQuoteWithMediaQuery,
  useGetAdminResumeQuoteQuery,
  useUploadAdminAdvertMediaMutation,
  useSetAdminPrimaryAdvertMediaMutation,
  useRemoveAdminAdvertMediaMutation,
  useReviewAdminQuoteMutation,
  useGetAdminSubscriptionPlansQuery,
  useGetAdminAdvertisementTiersQuery,
  useLazyGetAdminQuotePlanSelectionQuery,
  useGetAdminQuotePlanSelectionQuery,
  useSelectAdminAdvertPlanMutation,
} = adminCreateFlowApi;
