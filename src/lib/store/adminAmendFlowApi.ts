import { api } from "./api";
import type {
  GetAdminAdvertisementResponse,
  RemoveAdvertMediaRequest,
  RemoveAdvertMediaResponse,
  ReviewAdvertQuoteRequest,
  ReviewAdvertQuoteResponse,
  SaveAdvertPropertyInfoRequest,
  SaveAdvertPropertyInfoResponse,
  SetPrimaryAdvertMediaRequest,
  SetPrimaryAdvertMediaResponse,
  UploadAdvertMediaResponse,
} from "./adminFlowTypes";

export type UploadAdminAmendmentMediaRequest = {
  quoteRef: number;
  files: File[];
  primaryIndex: number;
};

/** Every amendment call stays on the ADMIN backend boundary. */
export const adminAmendFlowApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAdvertisement: builder.query<GetAdminAdvertisementResponse, string>({
      query: (advertisementRef) => ({
        url: "/admin/get-advertisement",
        params: { advertisementRef },
      }),
    }),
    amendAdminPropertyDetails: builder.mutation<
      SaveAdvertPropertyInfoResponse,
      SaveAdvertPropertyInfoRequest
    >({
      query: (body) => ({
        url: "/admin/amend-property-info",
        method: "POST",
        body,
      }),
    }),
    uploadAdminAmendmentMedia: builder.mutation<
      UploadAdvertMediaResponse,
      UploadAdminAmendmentMediaRequest
    >({
      query: ({ quoteRef, files, primaryIndex }) => {
        const body = new FormData();
        body.set("quoteRef", String(quoteRef));
        body.set("primaryIndex", String(primaryIndex));
        files.forEach((file) => body.append("photos", file));
        return { url: "/admin/amend-upload-media", method: "POST", body };
      },
    }),
    removeAdminAmendmentMedia: builder.mutation<
      RemoveAdvertMediaResponse,
      RemoveAdvertMediaRequest
    >({
      query: ({ quoteRef, mediaId }) => ({
        url: "/admin/amend-remove-media",
        method: "DELETE",
        params: { quoteRef, mediaId },
      }),
    }),
    setAdminAmendmentPrimaryMedia: builder.mutation<
      SetPrimaryAdvertMediaResponse,
      SetPrimaryAdvertMediaRequest
    >({
      query: ({ quoteRef, mediaId }) => ({
        url: "/admin/media/amend-change-primary",
        method: "PATCH",
        body: { quoteRef, mediaId },
      }),
    }),
    clearAdminAmendmentPrimaryMedia: builder.mutation<
      SetPrimaryAdvertMediaResponse,
      Pick<SetPrimaryAdvertMediaRequest, "quoteRef">
    >({
      query: ({ quoteRef }) => ({
        url: "/admin/media/amend-set-all-media-primary-false",
        method: "PATCH",
        params: { quoteRef },
      }),
    }),
    submitAdminAmendments: builder.mutation<
      ReviewAdvertQuoteResponse,
      ReviewAdvertQuoteRequest
    >({
      query: (body) => ({
        url: "/admin/amend-review-quote",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useLazyGetAdminAdvertisementQuery,
  useAmendAdminPropertyDetailsMutation,
  useUploadAdminAmendmentMediaMutation,
  useRemoveAdminAmendmentMediaMutation,
  useSetAdminAmendmentPrimaryMediaMutation,
  useClearAdminAmendmentPrimaryMediaMutation,
  useSubmitAdminAmendmentsMutation,
} = adminAmendFlowApi;
