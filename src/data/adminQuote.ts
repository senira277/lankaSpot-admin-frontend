import type { AdQuote } from "@/lib/admin-flow/types";

/** Empty local quote model used by the admin create and amendment workflows. */
export const initialAdvertQuote: AdQuote = {
  functionalGroup: undefined,
  categoryId: undefined,
  title: "",
  description: "",
  price: 0,
  districtId: undefined,
  district: "",
  cityId: undefined,
  city: "",
  town: "",
  nearestLandmark: "",
  distanceToNearestLandmarkInKm: undefined,
  address: "",
  propertyLocationConsent: false,
  latitude: null,
  longitude: null,
  features: [],
  photos: [],
  selectedPlan: "annual",
  paymentMethod: "card",
  aiGenerated: false,
};
