import { api } from "./api";
import type {
  AllCategories,
  AllCities,
  AllDistricts,
  AllFeatures,
  CityDTO,
  DistrictDTO,
} from "@/lib/admin-flow/types";
import type { GetFunctionalGroupsResponse, LankaspotResponse } from "./adminFlowTypes";

export type PropertyLocationConsentDTO = {
  version: string;
  message: string;
};

type PropertyLocationConsentResponse =
  | LankaspotResponse<PropertyLocationConsentDTO>
  | PropertyLocationConsentDTO;

function extractPropertyLocationConsent(
  response: PropertyLocationConsentResponse,
): PropertyLocationConsentDTO {
  if (!("success" in response)) return response;
  if (!response.success || !response.data) {
    throw new Error(response.message || "Property location consent wording is unavailable.");
  }
  return response.data;
}

export const adminCatalogApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminFunctionalGroups: builder.query<GetFunctionalGroupsResponse, void>({
      query: () => "/open-retrievals/get-all-functional-groups",
    }),
    getAdminCategories: builder.query<LankaspotResponse<AllCategories>, void>({
      query: () => "/open-retrievals/get-all-categories",
    }),
    getAdminDistricts: builder.query<LankaspotResponse<AllDistricts>, void>({
      query: () => "/open-retrievals/get-all-districts",
    }),
    getAdminCities: builder.query<LankaspotResponse<AllCities>, number>({
      query: (districtId) => ({
        url: "/open-retrievals/get-all-cities",
        params: { districtId },
      }),
    }),
    getAdminFeatures: builder.query<LankaspotResponse<AllFeatures>, number>({
      query: (categoryId) => ({
        url: "/open-retrievals/get-all-features",
        params: { categoryId },
      }),
    }),
    getAdminPropertyLocationConsent: builder.query<PropertyLocationConsentDTO, void>({
      query: () => "/open-retrievals/get-property-location-consent",
      transformResponse: extractPropertyLocationConsent,
    }),
    getAdminLocationByNearestLandmark: builder.query<
      LankaspotResponse<{ city: CityDTO; district: DistrictDTO }>,
      string
    >({
      query: (nearestLandmark) => ({
        url: "/open-retrievals/get-location-by-nearest-landmark",
        params: { nearestLandmark },
      }),
    }),
  }),
});

export const {
  useGetAdminFunctionalGroupsQuery,
  useGetAdminCategoriesQuery,
  useGetAdminDistrictsQuery,
  useGetAdminCitiesQuery,
  useGetAdminFeaturesQuery,
  useGetAdminPropertyLocationConsentQuery,
  useGetAdminLocationByNearestLandmarkQuery,
} = adminCatalogApi;
