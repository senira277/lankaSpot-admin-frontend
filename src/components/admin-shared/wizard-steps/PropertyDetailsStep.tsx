"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, BadgeCheck, Banknote, Building2, CircleHelp, MapPin, Star, KeyRound, HandCoins, UsersRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LocalLoader } from "@/components/ui/Loader";
import {
  hasValidPropertyCoordinates,
  isWithinSriLankaCoordinates,
} from "@/lib/admin-flow/propertyLocation";
import type { PropertyLocationConsentWording } from "@/lib/admin-flow/propertyLocation";
import type {
  AdQuote,
  CategoryDTO,
  CityDTO,
  DistrictDTO,
  Feature,
  FeatureSelection,
  FeatureValueType,
  FunctionalGroupDTO,
} from "@/lib/admin-flow/types";

const PropertyLocationMap = dynamic(
  () => import("./PropertyLocationMap").then((module) => module.PropertyLocationMap),
  {
    ssr: false,
    loading: () => <LocalLoader size="sm" className="h-[300px] rounded-xl border border-slate-200 bg-slate-50 sm:h-[360px]" />,
  },
);

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
const inputClass = "mt-2 h-11 border-slate-200 bg-white text-sm";
const selectClass =
  "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#001332] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";
const labelClass = "text-[10px] font-extrabold text-[#182c49]";

const functionalGroupPresentation: Record<string, { title: string; detail: string; icon: typeof KeyRound; color: string }> = {
  rent: { title: "Rent out", detail: "Find tenants for your property.", icon: KeyRound, color: "indigo" },
  sale: { title: "Sell", detail: "Reach buyers interested in your property.", icon: HandCoins, color: "orange" },
  find_investors: { title: "Find investors", detail: "Connect with people ready to invest.", icon: UsersRound, color: "emerald" },
};

/* -------------------------------------------------------------------------- */
/* Feature selection helpers                                                  */
/* -------------------------------------------------------------------------- */

/** Features without a valueType (e.g. older API responses) behave as plain yes/no features. */
const valueTypeOf = (feature: Feature): FeatureValueType => {
  const valueType = feature.valueType?.toUpperCase();
  return valueType === "NUMBER" || valueType === "TEXT" ? valueType : "NONE";
};

const isOtherFeature = (feature: Feature) => feature.name.trim().toLowerCase() === "other";
const isMainRoadDistance = (feature: Feature) => feature.name.trim().toLowerCase() === "distance to main road";

/** Returns an error message for a selected feature, or null when it is valid. */
export function getFeatureError(feature: Feature, selection?: FeatureSelection): string | null {
  if (!selection) return null;
  const value = selection.value?.trim() ?? "";

  switch (valueTypeOf(feature)) {
    case "NUMBER":
      if (!value) return "Enter a value";
      if (isMainRoadDistance(feature)) {
        if (!Number.isFinite(Number(value)) || Number(value) < 0) return "Enter a distance of 0 km or more";
        return null;
      }
      if (!Number.isInteger(Number(value)) || !(Number(value) > 0)) return "Enter a whole number greater than 0";
      return null;
    case "TEXT":
      return value ? null : "Enter a value";
    default:
      return null;
  }
}

/** True when every checked feature has a valid value. Use this to enable "Next". */
export function areFeatureSelectionsValid(features: Feature[], selections: FeatureSelection[]): boolean {
  const selectedFeaturesValid = selections.every((selection) => {
    const feature = features.find((item) => item.id === selection.featureId);
    return feature ? getFeatureError(feature, selection) === null : false;
  });
  const requiredNumberFeaturesValid = features
    .filter((feature) => valueTypeOf(feature) === "NUMBER")
    .every((feature) => {
      const selection = selections.find((item) => item.featureId === feature.id);
      return getFeatureError(feature, selection) === null;
    });

  return selectedFeaturesValid && requiredNumberFeaturesValid;
}

/** Builds the `features` array of the create-ad request: checked features only, value null for NONE. */
export function toFeatureRequest(features: Feature[], selections: FeatureSelection[]): FeatureSelection[] {
  return selections
    .filter((selection) => features.some((feature) => feature.id === selection.featureId))
    .map((selection) => {
      const feature = features.find((item) => item.id === selection.featureId)!;
      return {
        featureId: selection.featureId,
        value: valueTypeOf(feature) === "NONE" ? null : (selection.value ?? "").trim(),
      };
    });
}

/* -------------------------------------------------------------------------- */
/* Small building blocks                                                      */
/* -------------------------------------------------------------------------- */

function SectionTitle({
  icon: Icon,
  title,
  subtitle,
  badge,
}: {
  icon: typeof Building2;
  title: string;
  subtitle: string;
  badge?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
      <div className="flex gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-[#263d6b]">
          <Icon size={17} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-[#001332] sm:text-base">{title}</h2>
          <p className="mt-1 text-[10px] leading-4 text-slate-500">{subtitle}</p>
        </div>
      </div>
      {badge && (
        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[8px] font-extrabold text-[#a04100]">
          {badge}
        </span>
      )}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  hint,
  suffix,
  min,
  step,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  hint?: string;
  suffix?: string;
  min?: number;
  step?: number;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="ml-1 text-[#ff6900]">*</span>}
      </Label>
      <div className={suffix ? "relative" : undefined}>
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          min={min}
          step={step}
          required={required}
          className={`${inputClass}${suffix ? " pr-14" : ""}`}
        />
        {suffix && <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-[9px] text-slate-500">{hint}</p>}
    </div>
  );
}

function SelectField({
  id,
  label,
  required = false,
  children,
  ...selectProps
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "required" | "className">) {
  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="ml-1 text-[#ff6900]">*</span>}
      </Label>
      <select id={id} required={required} className={selectClass} {...selectProps}>
        {children}
      </select>
    </div>
  );
}

function EmptyNotice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">{children}</p>;
}

/* -------------------------------------------------------------------------- */
/* Step                                                                       */
/* -------------------------------------------------------------------------- */

export function PropertyDetailsStep({
  quote,
  onChange,
  onGoAI,
  mode = "create",
  functionalGroups: suppliedFunctionalGroups,
  categories,
  districts,
  cities,
  availableFeatures,
  featuresLoading = false,
  featuresError = false,
  onRetryFeatures,
  propertyLocationConsentWording,
  propertyLocationConsentLoading = false,
  onRetryPropertyLocationConsent,
}: {
  quote: AdQuote;
  onChange: (patch: Partial<AdQuote>) => void;
  onGoAI?: () => void;
  mode?: "create" | "amend";
  functionalGroups?: FunctionalGroupDTO[];
  categories: CategoryDTO[];
  districts: DistrictDTO[];
  /** Cities of the selected district only. The parent loads them when `quote.districtId` changes. */
  cities: CityDTO[];
  /** Active features of the selected category only. */
  availableFeatures: Feature[];
  featuresLoading?: boolean;
  featuresError?: boolean;
  onRetryFeatures?: () => void;
  propertyLocationConsentWording?: PropertyLocationConsentWording;
  propertyLocationConsentLoading?: boolean;
  onRetryPropertyLocationConsent?: () => void;
}) {
  const functionalGroups = (suppliedFunctionalGroups ?? (quote.functionalGroup ? [quote.functionalGroup] : []))
    .filter((group) => group.name in functionalGroupPresentation);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const locationRequestId = useRef(0);
  const hasSelectedPropertyLocation = quote.propertyLocationConsent &&
    hasValidPropertyCoordinates(quote.latitude, quote.longitude) &&
    isWithinSriLankaCoordinates(quote.latitude!, quote.longitude!);

  useEffect(() => () => {
    locationRequestId.current += 1;
  }, []);

  const useCurrentLocation = () => {
    setLocationError("");
    if (!quote.propertyLocationConsent || !propertyLocationConsentWording) return;
    if (!navigator.geolocation) {
      setLocationError("Location access is unavailable in this browser.");
      return;
    }

    setIsLocating(true);
    const requestId = ++locationRequestId.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== locationRequestId.current) return;
        const latitude = Number(coords.latitude.toFixed(7));
        const longitude = Number(coords.longitude.toFixed(7));
        if (!hasValidPropertyCoordinates(latitude, longitude)) {
          setLocationError("Your browser returned an invalid location. Please try again.");
          setIsLocating(false);
          return;
        }
        if (!isWithinSriLankaCoordinates(latitude, longitude)) {
          setLocationError("Your device location is outside Sri Lanka. Place the pin on the map instead.");
          setIsLocating(false);
          return;
        }
        onChange({ latitude, longitude });
        setIsLocating(false);
      },
      (error) => {
        if (requestId !== locationRequestId.current) return;
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Allow access in your browser and try again."
            : "We couldn’t get your location. Please try again.",
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    );
  };

  const changePropertyLocationConsent = (consent: boolean) => {
    if (consent) {
      if (!propertyLocationConsentWording) return;
      onChange({ propertyLocationConsent: true });
      return;
    }

    locationRequestId.current += 1;
    setIsLocating(false);
    setLocationError("");
    onChange({
      propertyLocationConsent: false,
      latitude: null,
      longitude: null,
    });
  };
  /* ---- category ---- */

  const selectCategory = (category: CategoryDTO) => {
    if (quote.categoryId === category.id) return;
    // Features belong to a category, so earlier selections no longer apply.
    onChange({ categoryId: category.id, categoryName: category.name, features: [] });
  };

  /* ---- location ---- */

  const selectDistrict = (value: string) => {
    const id = value ? Number(value) : undefined;
    const district = districts.find((item) => item.id === id);
    // districtId is a UI helper only and is never sent. Changing it clears the city.
    onChange({ districtId: id, district: district?.name ?? "", cityId: undefined, city: "" });
  };

  const selectCity = (value: string) => {
    const id = value ? Number(value) : undefined;
    const city = cities.find((item) => item.id === id);
    onChange({ cityId: id, city: city?.name ?? "" });
  };

  /* ---- features ---- */

  const findSelection = (featureId: number) => quote.features.find((item) => item.featureId === featureId);

  const toggleFeature = (feature: Feature, checked: boolean) => {
    const others = quote.features.filter((item) => item.featureId !== feature.id);
    onChange({
      features: checked
        ? [...others, { featureId: feature.id, value: valueTypeOf(feature) === "NONE" ? null : "" }]
        : others,
    });
  };

  const changeFeatureValue = (feature: Feature, value: string) => {
    const others = quote.features.filter((item) => item.featureId !== feature.id);

    onChange({
      features: value
        ? [...others, { featureId: feature.id, value }]
        : others,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          {mode === "create" && <p className="text-[9px] font-extrabold text-[#a04100]">NEW LANKASPOT LISTING</p>}
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#001332] sm:text-3xl">
            {mode === "amend" ? "Update property details" : quote.functionalGroup?.name === "sale" ? "Tell us about your property for sale" : quote.functionalGroup?.name === "find_investors" ? "Find investors for your property" : "Tell us about your rental property"}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-600">
            {mode === "amend" ? "Make the property changes requested by the reviewer." : "Use the categories, locations, and features provided by LankaSpot."}
          </p>
        </div>
        {onGoAI && <button
          type="button"
          onClick={onGoAI}
          className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[10px] font-extrabold text-[#293d68] hover:border-orange-300"
        >
          ✨ Use AI to fill this in <ArrowRight size={13} aria-hidden="true" className="ml-1 inline" />
        </button>}
      </header>

      {/* 1. Functional group */}
      <section className={cardClass}>
        <SectionTitle icon={KeyRound} title="1. What would you like to do?" subtitle={mode === "amend" ? "The listing goal can’t be changed during an amendment." : "Choose the goal for this property listing."} badge="REQUIRED" />
        <div className="grid gap-3 sm:grid-cols-3">
          {functionalGroups.map(({ id, name }) => {
            const { title, detail, icon: Icon, color } = functionalGroupPresentation[name];
            const selected = quote.functionalGroup?.name === name;
            const tone = color === "orange" ? "bg-orange-50 text-[#a04100]" : color === "emerald" ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-[#263d6b]";
            return <button key={name} type="button" aria-pressed={selected} disabled={mode === "amend"} onClick={() => onChange({ functionalGroup: { id, name } })}
              className={`group relative rounded-2xl border p-4 text-left transition-all sm:p-5 ${mode === "create" ? "hover:-translate-y-0.5 hover:shadow-md" : "cursor-default"} ${selected ? "border-[#ff6900] bg-orange-50/50 ring-2 ring-orange-200 shadow-sm" : "border-slate-200 bg-white"}`}>
              <span className={`grid size-11 place-items-center rounded-xl ${selected ? "bg-[#ff6900] text-white" : tone}`}><Icon size={20} aria-hidden="true" /></span>
              <strong className="mt-4 block text-sm font-extrabold text-[#001332]">{title}</strong>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{detail}</span>
              {selected && <span className="absolute right-3 top-3 text-emerald-700"><BadgeCheck size={18} aria-label="Selected" /></span>}
            </button>;
          })}
        </div>
      </section>

      {/* 2. Category */}
      <section className={cardClass}>
        <SectionTitle
          icon={Building2}
          title="2. Property classification"
          subtitle="Select a category from the backend catalog."
          badge="MANDATORY"
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const selected = quote.categoryId === category.id;
            return (
              <button
                type="button"
                key={category.id}
                aria-pressed={selected}
                onClick={() => selectCategory(category)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-[#ff6900] bg-orange-50/50 ring-1 ring-[#ff6900]"
                    : "border-slate-200 hover:border-orange-200"
                }`}
              >
                <span
                  className={`grid size-9 place-items-center rounded-lg ${
                    selected ? "bg-[#ff6900] text-white" : "bg-indigo-50 text-[#263d6b]"
                  }`}
                >
                  <Building2 size={16} aria-hidden="true" />
                </span>
                <strong className="mt-3 block text-xs font-extrabold text-[#001332]">{category.name}</strong>
                {selected && (
                  <span className="mt-2 block text-[9px] font-bold text-emerald-800">
                    <BadgeCheck size={11} aria-hidden="true" className="mr-1 inline" />
                    Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {categories.length === 0 && <EmptyNotice>Categories are loading or unavailable.</EmptyNotice>}
      </section>

      {/* 2. Location */}
      <section className={cardClass}>
        <SectionTitle
          icon={MapPin}
          title="3. Location & campus proximity"
          subtitle="Select the location and add the local details people need to assess this property."
          badge="MANDATORY"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Advertisement title"
            value={quote.title}
            onChange={(title) => onChange({ title })}
            placeholder="e.g. Furnished annex near University of Moratuwa"
            required
          />

          <SelectField
            id="district"
            label="District"
            required
            value={quote.districtId ?? ""}
            onChange={(event) => selectDistrict(event.target.value)}
          >
            <option value="">Select district</option>
            {districts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="city"
            label="City"
            required
            value={quote.cityId ?? ""}
            onChange={(event) => selectCity(event.target.value)}
            disabled={!quote.districtId}
          >
            <option value="">{quote.districtId ? "Select city" : "Select a district first"}</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </SelectField>

          <TextField
            label="Town"
            value={quote.town}
            onChange={(town) => onChange({ town })}
            placeholder="e.g. Katubedda"
            required
          />
          <TextField
            label="Address"
            value={quote.address ?? ""}
            onChange={(address) => onChange({ address })}
            placeholder="e.g. 2nd Lane, Molpe Road"
          />
          <TextField
            label="Nearest landmark"
            value={quote.nearestLandmark}
            onChange={(nearestLandmark) => onChange({ nearestLandmark })}
            placeholder="e.g. University of Moratuwa"
            required
          />
          <TextField
            label="Distance to nearest landmark (km)"
            type="number"
            value={quote.distanceToNearestLandmarkInKm ?? ""}
            onChange={(value) => onChange({ distanceToNearestLandmarkInKm: value === "" ? undefined : Math.round(Number(value) * 100) / 100 })}
            placeholder="e.g. 0.02"
            min={0}
            step={0.01}
          />
        </div>
      </section>

    <section
        id="property-location-section"
        aria-labelledby="property-location-consent-title"
        className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm"
      >
        <div className="bg-gradient-to-br from-[#fff7ef] via-white to-[#f6f5ff] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-[#a04100]"><MapPin size={20} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold tracking-wide text-[#a04100]">A BETTER MATCH FOR NEARBY SEEKERS</p>
            <h2 id="property-location-consent-title" className="mt-1 text-base font-extrabold text-[#001332] sm:text-lg">
              Show up when seekers search around here
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Add a private pin and nearby search can show seekers how close your property is to the places they care about. That helps the right people discover it and compare locations with confidence.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[
                "Appear in nearby and distance-based searches",
                "Help seekers judge the commute before they enquire",
                "Keep the exact pin private from public listings",
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-2 rounded-xl border border-white/80 bg-white/80 p-3 text-xs font-semibold leading-5 text-slate-700 shadow-sm">
                  <BadgeCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600" />
                  {benefit}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">Your precise coordinates are stored privately and aren&apos;t shown to seekers. Sharing is optional; your listing works either way.</p>

            {propertyLocationConsentLoading ? (
              <LocalLoader size="sm" className="mt-3 min-h-8" />
            ) : propertyLocationConsentWording ? (
              <>
                <label htmlFor="property-location-consent" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-orange-200 bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm">
                  <input
                    id="property-location-consent"
                    type="checkbox"
                    checked={quote.propertyLocationConsent}
                    onChange={(event) => changePropertyLocationConsent(event.target.checked)}
                    className="mt-1 size-5 shrink-0 cursor-pointer accent-[#ff6900] disabled:cursor-not-allowed"
                  />
                  <span><strong className="text-[#001332]">Yes, use my property&apos;s precise location for nearby search.</strong><br />{propertyLocationConsentWording.message}</span>
                </label>
              </>
            ) : (
              <>
                <div role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  Location consent wording could not be loaded. You can continue without sharing your exact location.
                  {onRetryPropertyLocationConsent && (
                    <button
                      type="button"
                      onClick={onRetryPropertyLocationConsent}
                      className="ml-1 cursor-pointer font-bold underline"
                    >
                      Try again
                    </button>
                  )}
                </div>
                {quote.propertyLocationConsent && (
                  <label htmlFor="property-location-consent" className="mt-3 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-slate-700">
                    <input
                      id="property-location-consent"
                      type="checkbox"
                      checked
                      onChange={() => changePropertyLocationConsent(false)}
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-[#ff6900]"
                    />
                    <span>Withdraw my previously recorded consent and remove the exact location from this quote version.</span>
                  </label>
                )}
              </>
            )}

          </div>
        </div>
        </div>

        {quote.propertyLocationConsent && propertyLocationConsentWording && (
          <div className="space-y-3 border-t border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#001332]">Pin your property</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">Use your device location, or click the map to place the pin yourself.</p>
              </div>
              <button
                type="button"
                onClick={useCurrentLocation}
                disabled={isLocating}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#001332] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#10264a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <MapPin size={15} aria-hidden="true" />
                {isLocating ? "Finding your location…" : "Use my current location"}
              </button>
            </div>
            <PropertyLocationMap
              latitude={hasSelectedPropertyLocation ? quote.latitude : null}
              longitude={hasSelectedPropertyLocation ? quote.longitude : null}
              onSelect={(latitude, longitude) => {
                setLocationError("");
                onChange({ latitude, longitude });
              }}
              onInvalidSelect={() => setLocationError("Place your pin within Sri Lanka.")}
            />
            <p aria-live="polite" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {hasSelectedPropertyLocation
                ? "Pin placed. Your exact address stays private; seekers only use it to discover and compare nearby properties."
                : "Choose a spot on the map or use your current location to place your private pin."}
            </p>
            {locationError && <p role="alert" className="text-xs font-semibold text-rose-700">{locationError}</p>}
          </div>
        )}
      </section>

      {/* 3. Pricing */}
      <section className={cardClass}>
        <SectionTitle
          icon={Banknote}
          title="4. Pricing"
          subtitle={quote.functionalGroup?.name === "sale" ? "Set the asking price for this property." : quote.functionalGroup?.name === "find_investors" ? "Share the amount you are seeking from investors." : "State the monthly rent clearly so seekers know what to expect."}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={quote.functionalGroup?.name === "sale" ? "Asking price (LKR)" : quote.functionalGroup?.name === "find_investors" ? "Investment sought (LKR)" : "Expected monthly rent (LKR)"}
            type="number"
            value={quote.price || ""}
            onChange={(value) => onChange({ price: Math.max(0, Number(value) || 0) })}
            placeholder="32,000"
            min={0}
            step={1}
            required
            suffix={quote.functionalGroup?.name === "rent" ? "/mo" : undefined}
          />
        </div>
      </section>

      {/* 4. Features */}
      <section className={cardClass}>
        <SectionTitle
          icon={Star}
          title="5. Property features"
          subtitle="Select the features this property offers and provide values where required."
          badge="BACKEND FEATURES"
        />
        {!quote.categoryId ? (
          <EmptyNotice>Select a property type to see its features.</EmptyNotice>
        ) : featuresLoading ? (
          <LocalLoader size="sm" className="min-h-16 rounded-xl border border-slate-200 bg-white" />
        ) : featuresError ? (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
            <p>We couldn&apos;t load the features for this property type.</p>
            {onRetryFeatures && (
              <button type="button" onClick={onRetryFeatures} className="mt-2 cursor-pointer font-bold underline">
                Try again
              </button>
            )}
          </div>
        ) : availableFeatures.length === 0 ? (
          <EmptyNotice>No predefined features are available for this category.</EmptyNotice>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {availableFeatures.map((feature) => {
              const selection = findSelection(feature.id);
              const checked = Boolean(selection);
              const valueType = valueTypeOf(feature);
              const otherFeature = isOtherFeature(feature);
              const error = getFeatureError(feature, selection);
              const inputId = `feature-${feature.id}-value`;

              return (
                <div
                  key={feature.id}
                  className={`rounded-xl border p-3 transition ${
                    checked ? "border-[#ff6900] bg-orange-50/40" : "border-slate-200"
                  }`}
                >
                  {valueType === "NONE" ? (
                    <label className="flex cursor-pointer gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => toggleFeature(feature, event.target.checked)}
                        className="mt-1 size-4 accent-[#ff6900]"
                      />
                      <span>
                        <strong className="block text-[10px] font-extrabold text-[#001332]">{feature.name}</strong>
                        {feature.description && (
                          <span className="mt-0.5 block text-[9px] leading-4 text-slate-500">{feature.description}</span>
                        )}
                      </span>
                    </label>
                  ) : otherFeature ? (
                    <div>
                      <label className="flex cursor-pointer gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(event) => toggleFeature(feature, event.target.checked)}
                          className="mt-1 size-4 accent-[#ff6900]"
                        />
                        <span>
                          <strong className="block text-[10px] font-extrabold text-[#001332]">{feature.name}</strong>
                          {feature.description && (
                            <span className="mt-0.5 block text-[9px] leading-4 text-slate-500">{feature.description}</span>
                          )}
                        </span>
                      </label>
                      {checked && (
                        <div className="mt-3 pl-7">
                          <Input
                            id={inputId}
                            aria-label={`${feature.name} value`}
                            aria-invalid={Boolean(error)}
                            type="text"
                            maxLength={100}
                            value={selection?.value ?? ""}
                            onChange={(event) => changeFeatureValue(feature, event.target.value)}
                            placeholder="Enter details"
                            className="h-9 border-slate-200 bg-white text-xs"
                          />
                          {error && <p className="mt-1 text-[9px] font-semibold text-red-600">{error}</p>}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label htmlFor={inputId} className="block text-[10px] font-extrabold text-[#001332]">
                        {feature.name}
                      </label>
                      {feature.description && (
                        <p className="mt-0.5 text-[9px] leading-4 text-slate-500">{feature.description}</p>
                      )}
                      <div className="mt-3 flex items-center gap-2">
                        <Input
                          id={inputId}
                          aria-label={`${feature.name} value`}
                          aria-invalid={Boolean(error)}
                          type={valueType === "NUMBER" ? "number" : "text"}
                          min={valueType === "NUMBER" ? (isMainRoadDistance(feature) ? 0 : 1) : undefined}
                          step={valueType === "NUMBER" ? (isMainRoadDistance(feature) ? "any" : 1) : undefined}
                          maxLength={100}
                          value={selection?.value ?? ""}
                          onChange={(event) => changeFeatureValue(feature, event.target.value)}
                          placeholder={valueType === "NUMBER" ? (isMainRoadDistance(feature) ? "e.g. 0.5" : "e.g. 2") : "Enter details"}
                          className="h-9 border-slate-200 bg-white text-xs"
                        />
                        {feature.unit?.trim() && (
                          <span className="shrink-0 text-[10px] font-bold text-slate-500">{feature.unit.trim()}</span>
                        )}
                      </div>
                      {error && <p className="mt-1 text-[9px] font-semibold text-red-600">{error}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Description */}
      <section className={cardClass}>
        <SectionTitle
          icon={CircleHelp}
          title="5. Property description"
          subtitle="Describe the property clearly for the advertisement."
        />
        <textarea
          value={quote.description ?? ""}
          onChange={(event) => onChange({ description: event.target.value })}
          rows={5}
          maxLength={1200}
          placeholder="Describe the rooms, furnishing, access, neighbourhood, and important house rules..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-xs leading-5 outline-none focus:border-orange-400"
        />
        <p className="mt-1 text-right text-[9px] text-slate-400">{(quote.description ?? "").length}/1200</p>
      </section>
    </div>
  );
}
