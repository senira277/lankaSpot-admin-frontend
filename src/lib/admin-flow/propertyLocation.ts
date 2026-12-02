import type { AdQuote, CreateAdRequest } from "./types";

export type PropertyLocationConsentWording = {
  version: string;
  message: string;
};

const PRIVATE_PROPERTY_LOCATION_FIELDS = new Set([
  "latitude",
  "longitude",
  "propertyLocationConsentText",
  "propertyLocationConsentVersion",
]);

const SRI_LANKA_COASTLINE: [number, number][] = [
  [9.835, 80.205], [9.72, 80.02], [9.43, 79.87], [9.12, 79.83],
  [8.8, 79.82], [8.48, 79.84], [8.12, 79.78], [7.78, 79.72],
  [7.42, 79.73], [7.08, 79.78], [6.75, 79.82], [6.44, 79.88],
  [6.16, 80.02], [5.94, 80.34], [5.92, 80.72], [6.02, 81.05],
  [6.22, 81.37], [6.48, 81.62], [6.82, 81.78], [7.18, 81.86],
  [7.56, 81.88], [7.94, 81.86], [8.3, 81.84], [8.64, 81.79],
  [8.96, 81.68], [9.24, 81.5], [9.48, 81.26], [9.68, 80.96],
  [9.8, 80.62], [9.835, 80.205],
];

export function isWithinSriLankaCoordinates(latitude: number, longitude: number): boolean {
  let inside = false;
  for (let i = 0, j = SRI_LANKA_COASTLINE.length - 1; i < SRI_LANKA_COASTLINE.length; j = i++) {
    const [latI, lngI] = SRI_LANKA_COASTLINE[i];
    const [latJ, lngJ] = SRI_LANKA_COASTLINE[j];
    const crossesLatitude = (latI > latitude) !== (latJ > latitude);
    const longitudeAtLatitude = ((lngJ - lngI) * (latitude - latI)) / (latJ - latI) + lngI;
    if (crossesLatitude && longitude < longitudeAtLatitude) inside = !inside;
  }
  return inside;
}

export type PropertyLocationRequestFields = Pick<
  CreateAdRequest,
  | "propertyLocationConsent"
  | "latitude"
  | "longitude"
  | "propertyLocationConsentText"
  | "propertyLocationConsentVersion"
>;

export function hasValidPropertyCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): boolean {
  return getValidPropertyCoordinates(latitude, longitude) !== null;
}

export function getValidPropertyCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): { latitude: number; longitude: number } | null {
  if (
    typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === "number" &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return { latitude, longitude };
  }
  return null;
}

export function getPropertyLocationRequestFields(
  quote: Pick<AdQuote, "propertyLocationConsent" | "latitude" | "longitude">,
  wording?: PropertyLocationConsentWording,
): PropertyLocationRequestFields {
  if (!quote.propertyLocationConsent) {
    return {
      propertyLocationConsent: false,
      latitude: null,
      longitude: null,
      propertyLocationConsentText: null,
      propertyLocationConsentVersion: null,
    };
  }

  const coordinates = getValidPropertyCoordinates(quote.latitude, quote.longitude);
  if (!coordinates) {
    throw new Error("Select the exact property location before continuing.");
  }
  if (!isWithinSriLankaCoordinates(coordinates.latitude, coordinates.longitude)) {
    throw new Error("Select a property location within Sri Lanka.");
  }
  if (!wording || !wording.message.trim() || !wording.version.trim()) {
    throw new Error("Property location consent wording is unavailable. Please try again.");
  }

  return {
    propertyLocationConsent: true,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    propertyLocationConsentText: wording.message,
    propertyLocationConsentVersion: wording.version,
  };
}

export function omitPropertyCoordinates<T extends object>(
  value: T,
): Omit<T, "latitude" | "longitude"> {
  const safeValue = { ...value };
  Reflect.deleteProperty(safeValue, "latitude");
  Reflect.deleteProperty(safeValue, "longitude");
  return safeValue;
}

export function stripPrivatePropertyLocationFields(
  value: unknown,
  removeConsentStatus = false,
  preserveCoordinates = false,
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stripPrivatePropertyLocationFields(item, removeConsentStatus, preserveCoordinates));
  }
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) =>
        !(preserveCoordinates
          ? key === "propertyLocationConsentText" || key === "propertyLocationConsentVersion"
          : PRIVATE_PROPERTY_LOCATION_FIELDS.has(key)) &&
        !(removeConsentStatus && key === "propertyLocationConsent"),
      )
      .map(([key, item]) => [
        key,
        stripPrivatePropertyLocationFields(item, removeConsentStatus, preserveCoordinates),
      ]),
  );
}
