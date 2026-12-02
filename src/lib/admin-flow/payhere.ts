/**
 * PayHere onsite checkout (payhere.js popup). The customer pays in a window on top of our
 * page instead of being redirected away.
 *
 * Every payment field, including `hash`, is produced by our server. The merchant secret never
 * reaches the browser, and the amount is the one the server signed.
 * Docs: https://support.payhere.lk/api-&-mobile-sdk/javascript-sdk
 */

const PAYHERE_SCRIPT_URL = "https://www.payhere.lk/lib/payhere-2.0.js";

type PayherePayment = {
  sandbox: boolean;
  return_url: undefined;
  cancel_url: undefined;
  [field: string]: string | boolean | undefined;
};

type PayhereGlobal = {
  startPayment: (payment: PayherePayment) => void;
  onCompleted?: (orderId: string) => void;
  onDismissed?: () => void;
  onError?: (error: string) => void;
};

declare global {
  interface Window {
    payhere?: PayhereGlobal;
  }
}

export type PayhereCallbacks = {
  /**
   * Fires when checkout finishes, but the payment may still have FAILED.
   * The server's notify_url result is the only source of truth.
   */
  onCompleted: (orderId: string) => void;
  /** The customer closed the payment window before paying. */
  onDismissed: () => void;
  /** PayHere rejected the parameters (bad hash, unregistered domain, and so on). */
  onError: (message: string) => void;
};

export type PayhereCheckoutInput = {
  sandbox: boolean;
  /** Server-built fields: merchant_id, order_id, items, amount, currency, hash, customer details, notify_url. */
  fields: Record<string, string>;
};

let scriptPromise: Promise<void> | null = null;

/** Loads payhere.js once. Safe to call early so the popup opens instantly later. */
export function loadPayhereScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PayHere can only load in the browser."));
  }

  if (window.payhere) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PAYHERE_SCRIPT_URL;
    script.async = true;

    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      scriptPromise = null; // allow a retry
      reject(new Error("We couldn’t load the secure payment window."));
    };

    document.head.appendChild(script);
  });

  return scriptPromise;
}

/** Opens the PayHere popup. Resolves once the window is opened; outcomes arrive via the callbacks. */
export async function startPayherePayment(
  { sandbox, fields }: PayhereCheckoutInput,
  callbacks: PayhereCallbacks
): Promise<void> {
  await loadPayhereScript();

  const payhere = window.payhere;

  if (!payhere) {
    throw new Error("We couldn’t load the secure payment window.");
  }

  // Set on every call so the callbacks always close over the latest state.
  payhere.onCompleted = callbacks.onCompleted;
  payhere.onDismissed = callbacks.onDismissed;
  payhere.onError = callbacks.onError;

  payhere.startPayment({
    ...fields,
    sandbox,
    // PayHere's popup example leaves both unset; the result is read from our server instead.
    return_url: undefined,
    cancel_url: undefined,
  });
}