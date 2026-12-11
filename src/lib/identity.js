// Validation partagée (client + serveur) du téléphone et de la carte d'identité.

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return null;
  const local = digits.startsWith("216") && digits.length === 11 ? digits.slice(3) : digits;
  return /^[2-9]\d{7}$/.test(local) ? `216${local}` : null;
}

export function isValidPhone(value) {
  return Boolean(normalizePhone(value));
}

export function normalizeCin(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return /^\d{8}$/.test(digits) ? digits : null;
}

export function isValidCin(value) {
  return Boolean(normalizeCin(value));
}