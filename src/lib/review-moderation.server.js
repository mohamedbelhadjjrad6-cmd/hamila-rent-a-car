// Modération des avis sans IA : filtres automatiques, donc aucun crédit consommé.
const URL_OR_EMAIL_RE = /(https?:\/\/|www\.|[a-z0-9.-]+\.(com|net|org|fr|tn|io|xyz|ru|cn)\b|@[a-z0-9.-]+\.[a-z]{2,})/i;
const REPEATED_CHARS_RE = /(.)\1{5,}/;
const PHONE_RE = /(?:\+?\d[\s.-]?){8,}/;
const OBVIOUS_PROFANITY_RE =
  /\b(putain|merde|connard|connasse|salope|encul[eé]|fdp|ntm|nique|batard|b[aâ]tard|pute|chier|bordel|couille|bite|chatte|fuck|shit|bitch|asshole|cunt|dick|whore|zebbi|zabi|kahba|9ahba|nayek|mnayek|miboun|3asba|asba|nik|nam|kess)\b/i;

function failsQuickCheck(text) {
  if (URL_OR_EMAIL_RE.test(text)) return true;
  if (REPEATED_CHARS_RE.test(text)) return true;
  if (PHONE_RE.test(text)) return true;
  if (OBVIOUS_PROFANITY_RE.test(text)) return true;
  return false;
}

export async function moderateReview(_base44, { author_name, city, comment }) {
  const combined = `${author_name} ${city || ""} ${comment}`;
  if (failsQuickCheck(combined)) {
    return { allowed: false, reason: "Contenu inapproprié ou lien interdit." };
  }
  return { allowed: true, reason: "" };
}