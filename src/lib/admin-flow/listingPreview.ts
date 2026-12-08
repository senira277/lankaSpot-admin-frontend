import type { AdQuote, AdQuoteFeatureDTO, Feature, FunctionalGroupDTO } from "@/lib/admin-flow/types";
import type { GetAdvertQuoteResponseData } from "@/lib/store/adminFlowTypes";

export type ListingPreviewData = {
  title: string;
  description: string;
  price: number;
  functionalGroup?: FunctionalGroupDTO;
  categoryName: string;
  district: string;
  city: string;
  town: string;
  nearestLandmark: string;
  photoUrls: string[]; // cover first
  features: AdQuoteFeatureDTO[];
  aiGenerated?: boolean;
  trustScore?: number;
};

// Photos in these states shouldn't appear in the seeker preview.
export const HIDDEN_MEDIA = new Set(["REQUESTED_DELETION", "REJECTED"]);

export function getVisibleImageMedia(
  media: GetAdvertQuoteResponseData["media"]
) {
  return media.filter(
    (item) => item.mediaType === "IMAGE" && !HIDDEN_MEDIA.has(item.mediaStatus)
  );
}

// Backend response -> preview model (used by the review step).
export function toListingPreview(
  data: GetAdvertQuoteResponseData
): ListingPreviewData {
  const { quote, media, features } = data;

  const photos = getVisibleImageMedia(media);
  const cover = photos.find((m) => m.primary) ?? photos[0];
  const photoUrls = cover
    ? [cover.url, ...photos.filter((m) => m.id !== cover.id).map((m) => m.url)]
    : quote.coverImage
      ? [quote.coverImage, ...photos.map((m) => m.url).filter((url) => url !== quote.coverImage)]
      : [];

  return {
    title: quote.title,
    description: quote.description ?? "",
    price: quote.price,
    functionalGroup: quote.functionalGroup,
    categoryName: quote.categoryName,
    district: quote.district,
    city: quote.city,
    town: quote.town,
    nearestLandmark: quote.nearestLandmark,
    photoUrls,
    features,
    aiGenerated: quote.source === "AI",
  };
}

// Local form state -> preview model (for screens that haven't saved to the backend yet).
export function quoteToListingPreview(
  quote: AdQuote,
  photoUrls: string[] = [],
  featureDefinitions: Feature[] = [],
): ListingPreviewData {
  const urls = photoUrls.length
    ? photoUrls
    : quote.photos.length
      ? quote.photos
      : quote.coverImage
        ? [quote.coverImage]
        : [];

  return {
    title: quote.title,
    description: quote.description ?? "",
    price: quote.price,
    functionalGroup: quote.functionalGroup,
    categoryName: quote.categoryName ?? "Rental property",
    district: quote.district ?? "",
    city: quote.city ?? "",
    town: quote.town,
    nearestLandmark: quote.nearestLandmark,
    photoUrls: urls,
    features: quote.features.map(({ featureId, value }) => {
      const definition = featureDefinitions.find((feature) => feature.id === featureId);
      return {
        id: featureId,
        name: definition?.name ?? `Feature ${featureId}`,
        icon: definition?.icon,
        slug: definition?.slug,
        unit: definition?.unit,
        value,
      };
    }),
    aiGenerated: quote.aiGenerated,
    trustScore: quote.trustScore,
  };
}
