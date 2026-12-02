import { Building2, Check, ExternalLink, Sparkles } from "lucide-react";
import { LocalLoader } from "@/components/ui/Loader";
import type { AdQuote } from "@/lib/admin-flow/types";
import { calculateDiscountAmount } from "@/lib/admin-flow/pricing";
import type {
  AdvertisementTierDTO,
  AppliedDiscount,
  BillingPeriod,
  SubscriptionPlanDTO,
} from "@/lib/store/adminFlowTypes";
import { DiscountCodeBox } from "./DiscountCodeBox";

interface PlanSelectionStepProps {
  // Subscription plans (required, pick one)
  plans: SubscriptionPlanDTO[];
  plansLoading: boolean;
  plansError: boolean;
  onRetryPlans: () => void;
  selectedPlanId?: number;
  onSelectPlan: (id: number) => void;

  // Advertisement tiers / add-ons (optional, pick any, none selected by default)
  tiers: AdvertisementTierDTO[];
  tiersLoading: boolean;
  tiersError: boolean;
  onRetryTiers: () => void;
  selectedTierIds: number[];
  onToggleTier: (id: number) => void;

  // Discount code (optional, applied to the whole subtotal)
  appliedDiscount: AppliedDiscount | null;
  onApplyDiscount: (code: string) => Promise<void>;
  onRemoveDiscount: () => void;

  quote: AdQuote;
}

const periodLabel: Record<BillingPeriod, string> = {
  MONTHLY: "month",
  SIX_MONTHS: "6 months",
  YEARLY: "year",
};

// AdvertisementTier has no currency column; it is priced in the plan's currency.
const DEFAULT_CURRENCY = "LKR";

// Page that explains what a tier gives the user and its policies. Opens in a new tab.
// ASSUMPTION: create a route at /advertising-tiers/[code], or change this builder.
function tierInfoHref(tier: AdvertisementTierDTO) {
  return `/advertising-tiers/${encodeURIComponent(tier.code)}`;
}

function formatPrice(price: number, currency: string) {
  return `${price.toLocaleString("en-LK")} ${currency}`;
}

function formatDuration(days: number) {
  return days === 1 ? "1 day" : `${days} days`;
}

export function PlanSelectionStep({
  plans,
  plansLoading,
  plansError,
  onRetryPlans,
  selectedPlanId,
  onSelectPlan,
  tiers,
  tiersLoading,
  tiersError,
  onRetryTiers,
  selectedTierIds,
  onToggleTier,
  appliedDiscount,
  onApplyDiscount,
  onRemoveDiscount,
  quote,
}: PlanSelectionStepProps) {
  const plan = plans.find((item) => item.id === selectedPlanId);
  const selectedTiers = tiers.filter((t) => selectedTierIds.includes(t.id));

  const currency = plan?.currency ?? DEFAULT_CURRENCY;
  const addOnsTotal = selectedTiers.reduce((sum, t) => sum + t.price, 0);
  const subtotal = (plan?.price ?? 0) + addOnsTotal;
  const discountAmount = appliedDiscount
    ? calculateDiscountAmount(subtotal, appliedDiscount.percentage)
    : 0;
  const totalPayable = subtotal - discountAmount;

  return (
    <div>
      <header className="mb-5">
        <p className="inline-flex rounded-full bg-orange-50 px-3 py-1.5 text-[9px] font-extrabold text-[#a04100]">
          STEP 4 OF 6 · MONETIZATION &amp; REACH
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[#001332] sm:text-3xl">
          Choose an advertising plan for your listing
        </h1>

        <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-600">
          Select a plan to choose how long your listing stays visible, then
          optionally add promotions to reach more people.
        </p>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <div className="space-y-6">
          {/* ---------------------------- Plans ---------------------------- */}
          <section className="space-y-3" aria-labelledby="plans-heading">
            <h2
              id="plans-heading"
              className="text-xs font-extrabold text-[#001332]"
            >
              1. Choose a plan
            </h2>

            {plansLoading && (
              <LocalLoader className="min-h-56 rounded-2xl border border-slate-200 bg-white" />
            )}

            {!plansLoading && plansError && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-xs text-rose-700"
              >
                <p className="font-semibold">
                  We couldn’t load the advertising plans.
                </p>
                <button
                  type="button"
                  onClick={onRetryPlans}
                  className="mt-3 rounded-lg border border-rose-300 bg-white px-3 py-2 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                >
                  Try again
                </button>
              </div>
            )}

            {!plansLoading && !plansError && plans.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
                No advertising plans are available right now. Please check back
                shortly.
              </div>
            )}

            {plans.map((item) => {
              const selected = selectedPlanId === item.id;

              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onSelectPlan(item.id)}
                  aria-pressed={selected}
                  className={`relative w-full rounded-2xl border bg-white p-4 text-left shadow-sm transition sm:p-5 ${
                    selected
                      ? "border-[#ff6900] ring-2 ring-orange-100"
                      : "border-slate-200 hover:border-orange-200"
                  }`}
                >
                  {item.mostPopular && (
                    <span className="absolute -top-2.5 left-5 rounded-full bg-[#ff6900] px-3 py-1 text-[8px] font-extrabold text-white">
                      MOST POPULAR
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <span
                        className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                          selected ? "border-[#ff6900]" : "border-slate-300"
                        }`}
                      >
                        {selected && (
                          <span className="size-2.5 rounded-full bg-[#ff6900]" />
                        )}
                      </span>

                      <div>
                        <h3 className="text-sm font-extrabold text-[#001332]">
                          {item.name}
                        </h3>

                        {item.description && (
                          <p className="mt-1 text-[10px] leading-5 text-slate-500">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="shrink-0 text-right">
                      <strong className="block text-xl font-extrabold text-[#a04100]">
                        {formatPrice(item.price, item.currency)}
                      </strong>

                      <span className="text-[9px] text-slate-500">
                        / {periodLabel[item.billingPeriod] ?? "period"}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </section>

          {/* --------------------------- Add-ons --------------------------- */}
          <section className="space-y-3" aria-labelledby="addons-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="addons-heading"
                className="text-xs font-extrabold text-[#001332]"
              >
                2. Boost your listing{" "}
                <span className="font-semibold text-slate-500">(optional)</span>
              </h2>
            </div>

            {tiersLoading && (
              <LocalLoader className="min-h-48 rounded-2xl border border-slate-200 bg-white" />
            )}

            {/* Add-ons are optional, so a failure must not block the step. */}
            {!tiersLoading && tiersError && (
              <div
                role="alert"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"
              >
                <p className="font-semibold">
                  We couldn’t load the optional add-ons. You can still continue
                  without them.
                </p>
                <button
                  type="button"
                  onClick={onRetryTiers}
                  className="mt-3 rounded-lg border border-amber-300 bg-white px-3 py-2 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                >
                  Try again
                </button>
              </div>
            )}

            {!tiersLoading && !tiersError && tiers.length === 0 && (
              <p className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
                No add-ons are available right now.
              </p>
            )}

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              {tiers.map((tier) => {
                const checked = selectedTierIds.includes(tier.id);

                return (
                  // The card is a div so the "More info" link is not nested inside a button.
                  <div
                    key={tier.id}
                    className={`relative flex h-full flex-col rounded-2xl border bg-white shadow-sm transition ${
                      checked
                        ? "border-[#ff6900] ring-2 ring-orange-100"
                        : "border-slate-200 hover:border-orange-200"
                    }`}
                  >
                    {tier.mostPopular && (
                      <span className="absolute -top-2.5 left-4 rounded-full bg-[#ff6900] px-3 py-1 text-[8px] font-extrabold text-white">
                        MOST POPULAR
                      </span>
                    )}

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onToggleTier(tier.id)}
                      className="flex flex-1 flex-col rounded-t-2xl p-4 pb-2 text-left"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded border-2 ${
                              checked
                                ? "border-[#ff6900] bg-[#ff6900] text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {checked && <Check size={12} aria-hidden="true" />}
                          </span>

                          <h3 className="flex items-center gap-1 text-xs font-extrabold text-[#001332]">
                            <Sparkles
                              size={12}
                              aria-hidden="true"
                              className="text-[#ff6900]"
                            />
                            {tier.name}
                          </h3>
                        </div>

                        <strong className="shrink-0 text-xs font-extrabold text-[#a04100]">
                          + {formatPrice(tier.price, DEFAULT_CURRENCY)}
                        </strong>
                      </div>

                      {tier.description && (
                        <p className="mt-2 text-[10px] leading-5 text-slate-500">
                          {tier.description}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-1">
                      <p className="text-[10px] font-extrabold text-slate-700">
                        Runs for {formatDuration(tier.durationDays)}
                      </p>

                      <a
                        href={tierInfoHref(tier)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#a04100] underline-offset-2 hover:underline"
                      >
                        More info
                        <ExternalLink size={11} aria-hidden="true" />
                        <span className="sr-only">
                          about {tier.name} (opens in a new tab)
                        </span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* --------------------------- Summary --------------------------- */}
        <aside className="space-y-3 lg:sticky lg:top-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#001332]">
              Listing summary
            </h2>

            <div className="mt-4 flex gap-3 rounded-xl bg-indigo-50 p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-[#273f6c]">
                <Building2 size={18} aria-hidden="true" />
              </span>

              <span className="min-w-0">
                <strong className="block truncate text-xs text-[#001332]">
                  {quote.title || "New property advertisement"}
                </strong>

                <span className="mt-1 block text-[9px] text-slate-500">
                  {quote.town || "Location not added"} ·{" "}
                  {quote.nearestLandmark || "Nearest landmark not specified"}
                </span>
              </span>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>{quote.functionalGroup?.name === "sale" ? "Asking price" : quote.functionalGroup?.name === "find_investors" ? "Investment sought" : "Target rent"}</span>

                <strong className="text-[#001332]">
                  Rs. {quote.price.toLocaleString("en-LK")}{quote.functionalGroup?.name === "rent" ? " /mo" : ""}
                </strong>
              </div>

              <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                <span>{plan ? plan.name : "Plan"}</span>

                <strong className="text-[#001332]">
                  {plan ? formatPrice(plan.price, plan.currency) : "Not selected"}
                </strong>
              </div>

              {selectedTiers.map((tier) => (
                <div
                  key={tier.id}
                  className="mt-2 flex justify-between text-[10px] text-slate-500"
                >
                  <span>{tier.name}</span>

                  <strong className="text-[#001332]">
                    + {formatPrice(tier.price, currency)}
                  </strong>
                </div>
              ))}

              {plan && appliedDiscount && (
                <>
                  <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                    <span>Subtotal</span>

                    <strong className="text-[#001332]">
                      {formatPrice(subtotal, currency)}
                    </strong>
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] text-emerald-700">
                    <span>
                      Discount ({appliedDiscount.percentage}% ·{" "}
                      <span className="font-mono font-bold">
                        {appliedDiscount.code}
                      </span>
                      )
                    </span>

                    <strong>− {formatPrice(discountAmount, currency)}</strong>
                  </div>
                </>
              )}

              <div
                className={`flex justify-between pt-3 text-xs font-extrabold text-[#001332] ${
                  plan && appliedDiscount
                    ? "mt-3 border-t border-dashed border-slate-200"
                    : "mt-3 border-t border-slate-100"
                }`}
              >
                <span>Total payable</span>

                <span className="text-[#a04100]">
                  {plan ? formatPrice(totalPayable, currency) : "—"}
                </span>
              </div>
            </div>
          </section>

          <DiscountCodeBox
            applied={appliedDiscount}
            disabled={!plan}
            onApply={onApplyDiscount}
            onRemove={onRemoveDiscount}
          />

          <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <h2 className="text-xs font-extrabold text-emerald-900">
              Choose what fits your listing
            </h2>

            <p className="mt-1 text-[10px] leading-5 text-emerald-900/75">
              Your ad will be submitted for review after checkout. Plans and
              add-ons do not guarantee a particular number of enquiries.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
