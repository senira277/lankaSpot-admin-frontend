/**
 * Display-only discount math for the wizard. The server recalculates the real amount at
 * checkout from the stored plan, tiers and code, so this must never be treated as authoritative.
 *
 * Rounds to 2 decimals and never exceeds the subtotal.
 */
export function calculateDiscountAmount(
  subtotal: number,
  percentage: number
): number {
  const amount = Math.round(subtotal * percentage) / 100;

  return Math.min(Math.max(amount, 0), subtotal)}