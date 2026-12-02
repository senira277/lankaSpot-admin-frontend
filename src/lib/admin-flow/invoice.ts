import type {
  AdvertisementTierDTO,
  AppliedDiscount,
  BillingPeriod,
  SubscriptionPlanDTO,
} from "@/lib/store/adminFlowTypes";
import { calculateDiscountAmount } from "./pricing";

/**
 * One shape for an invoice on screen. Today it is built from the wizard state (a preview).
 * Once the backend issues real invoices, the same shape is filled from the API response, so
 * InvoiceSummary renders both without changes.
 */

export type InvoiceLineItem = {
  id: string;
  kind: "PLAN" | "ADD_ON";
  name: string;
  /** Duration or billing note shown under the name, e.g. "1 month" or "Runs for 7 days". */
  detail: string;
  amount: number;
};

export type InvoiceDiscount = {
  code: string;
  percentage: number;
  amount: number;
};

export type InvoiceView = {
  /** null while this is only a preview. The server assigns the number when it issues the invoice. */
  invoiceNumber: string | null;
  currency: string;
  listingTitle: string;
  quoteRef: number | null;
  lines: InvoiceLineItem[];
  subtotal: number;
  discount: InvoiceDiscount | null;
  totalPayable: number;
};

const BILLING_PERIOD_DURATION: Record<BillingPeriod, string> = {
  MONTHLY: "1 month",
  SIX_MONTHS: "6 months",
  YEARLY: "1 year",
};

export function formatMoney(amount: number, currency: string): string {
  return `${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

function formatDays(days: number): string {
  return days === 1 ? "1 day" : `${days} days`;
}

type BuildInvoicePreviewInput = {
  listingTitle: string;
  quoteRef: number | null;
  plan: SubscriptionPlanDTO | undefined;
  tiers: AdvertisementTierDTO[];
  discount: AppliedDiscount | null;
};

/** Returns null until a plan is chosen, since there is nothing to invoice yet. */
export function buildInvoicePreview({
  listingTitle,
  quoteRef,
  plan,
  tiers,
  discount,
}: BuildInvoicePreviewInput): InvoiceView | null {
  if (!plan) return null;

  const lines: InvoiceLineItem[] = [
    {
      id: `plan-${plan.id}`,
      kind: "PLAN",
      name: plan.name,
      detail: `Listing visible for ${
        BILLING_PERIOD_DURATION[plan.billingPeriod] ?? "the billing period"
      }`,
      amount: plan.price,
    },
    ...tiers.map<InvoiceLineItem>((tier) => ({
      id: `tier-${tier.id}`,
      kind: "ADD_ON",
      name: tier.name,
      detail: `Runs for ${formatDays(tier.durationDays)}`,
      amount: tier.price,
    })),
  ];

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);

  const invoiceDiscount: InvoiceDiscount | null = discount
    ? {
        code: discount.code,
        percentage: discount.percentage,
        amount: calculateDiscountAmount(subtotal, discount.percentage),
      }
    : null;

  return {
    invoiceNumber: null,
    currency: plan.currency,
    listingTitle: listingTitle.trim() || "Your property listing",
    quoteRef,
    lines,
    subtotal,
    discount: invoiceDiscount,
    totalPayable: subtotal - (invoiceDiscount?.amount ?? 0),
  };
}