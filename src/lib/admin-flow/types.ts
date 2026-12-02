export type AdQuoteStatus =
  | "IN_COMPLETE"
  | "COMPLETE"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "REQUESTED_CHANGES";
export type AdSource = "USER" | "AI";
export type FeatureValueType = "NONE" | "NUMBER" | "TEXT";

export type Feature = {
  id: number;
  name: string;
  slug?: string;
  icon?: string | null;
  description?: string | null;
  valueType?: FeatureValueType;
  unit?: string | null;
};
export type CategoryDTO = { id: number; name: string };
export type FunctionalGroupDTO = { id: number; name: string };
export type DistrictDTO = { id: number; name: string };
export type CityDTO = { id: number; name: string };
export type AllCategories = { categories: CategoryDTO[] };
export type AllDistricts = { districts: DistrictDTO[] };
export type AllCities = { cities: CityDTO[] };
export type AllFeatures = { features: Feature[] };

export type FeatureSelection = {
  quoteRef?: number;
  featureId: number;
  value: string | null;
};
export type AdQuoteFeatureDTO = {
  quoteRef?: number;
  id: number;
  name: string;
  slug?: string;
  icon?: string | null;
  value: string | null;
  unit?: string | null;
};

/** Admin create/amend quote form model. */
export type AdQuote = {
  quoteRef?: number;
  id?: number;
  version?: number;
  slug?: string;
  status?: AdQuoteStatus;
  functionalGroup?: FunctionalGroupDTO;
  source?: AdSource;
  createdAt?: string;
  updatedAt?: string;
  categoryId?: number;
  categoryName?: string;
  title: string;
  description?: string;
  price: number;
  cityId?: number;
  city: string;
  town: string;
  nearestLandmark: string;
  distanceToNearestLandmarkInKm?: number;
  address?: string;
  propertyLocationConsent: boolean;
  latitude?: number | null;
  longitude?: number | null;
  features: FeatureSelection[];
  districtId?: number;
  district: string;
  photos: string[];
  coverImage?: string;
  selectedPlanId?: number;
  selectedTierIds?: number[];
  selectedPlan: "monthly" | "quarterly" | "annual";
  paymentMethod: "card" | "bank-transfer" | "lanka-qr";
  aiGenerated: boolean;
  trustScore?: number;
};

export type CreateAdRequest = {
  functionalGroup: FunctionalGroupDTO;
  categoryId: number;
  title: string;
  description?: string;
  price: number;
  cityId: number;
  town: string;
  nearestLandmark: string;
  distanceToNearestLandmarkInKm: number | null;
  address?: string;
  propertyLocationConsent: boolean;
  latitude: number | null;
  longitude: number | null;
  propertyLocationConsentText: string | null;
  propertyLocationConsentVersion: string | null;
  features: FeatureSelection[];
};
