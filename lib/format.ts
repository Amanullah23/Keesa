// Single source of truth for currency formatting.
// Change CURRENCY / LOCALE here and every amount in the app updates.

const CURRENCY = "AFN";
const LOCALE = "en-US";

export function formatCurrency(amount: number, opts?: { showSign?: boolean }) {
  const rounded = Math.round(amount);
  const sign = opts?.showSign && rounded > 0 ? "+" : "";
  return `${sign}${rounded.toLocaleString(LOCALE)} ${CURRENCY}`;
}
