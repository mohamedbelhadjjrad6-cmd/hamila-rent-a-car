// Stripe ne règle pas en dinars tunisiens : les montants sont débités en euros.
// Le site affiche des prix en DT et convertit au moment du paiement.

export const DEFAULT_EUR_RATE = 3.35; // 1 EUR ≈ 3,35 DT (modifiable dans les réglages)

export function resolveEurRate(settings) {
  const rate = Number(settings?.eur_rate);
  return Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_EUR_RATE;
}

// Montant en DT → centimes d'euro.
export function dtToEurCents(amountDT, rate) {
  const value = Number(amountDT);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round((value / rate) * 100);
}

export function formatEurFromCents(cents) {
  if (typeof cents !== "number" || Number.isNaN(cents)) return null;
  return `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100)} €`;
}

export function formatEurFromDT(amountDT, rate) {
  const cents = dtToEurCents(amountDT, rate);
  return cents > 0 ? formatEurFromCents(cents) : null;
}

// Montant en DT → millimes (1 DT = 1000 millimes), utilisé pour le paiement Konnect.
export function dtToMillimes(amountDT) {
  const value = Number(amountDT);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 1000);
}

// Affiche un montant selon la devise enregistrée sur la réservation (TND en millimes, sinon euros en centimes).
export function formatAmountByCurrency(amount, currency) {
  if (typeof amount !== "number" || Number.isNaN(amount)) return null;
  if (currency === "TND") {
    return `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount / 1000)} DT`;
  }
  return formatEurFromCents(amount);
}