const URL_OR_EMAIL_RE = /(https?:\/\/|www\.|[a-z0-9.-]+\.(com|net|org|fr|tn|io|xyz|ru|cn)\b|@[a-z0-9.-]+\.[a-z]{2,})/i;
const REPEATED_CHARS_RE = /(.)\1{5,}/;
const OBVIOUS_PROFANITY_RE =
  /\b(putain|merde|connard|connasse|salope|encul[eé]|fdp|ntm|nique|batard|b[aâ]tard|pute|chier|bordel|couille|bite|chatte|fuck|shit|bitch|asshole|cunt|dick|whore|zebbi|zabi|kahba|9ahba|nayek|mnayek|miboun|3asba|asba|nik|nam|kess)\b/i;

function failsQuickCheck(text) {
  if (URL_OR_EMAIL_RE.test(text)) return true;
  if (REPEATED_CHARS_RE.test(text)) return true;
  if (OBVIOUS_PROFANITY_RE.test(text)) return true;
  return false;
}

export async function moderateReview(base44, { author_name, city, comment }) {
  const combined = `${author_name} ${city || ""} ${comment}`;
  if (failsQuickCheck(combined)) {
    return { allowed: false, reason: "Contenu inapproprié ou lien interdit." };
  }

  const prompt = [
    "Tu es le modérateur strict des avis clients de l'agence HAMILA RENT A CAR (location de voitures en Tunisie).",
    "Analyse l'avis suivant et décide s'il peut être publié.",
    "REFUSE (allowed: false) si le nom, la ville ou le commentaire contient :",
    "- des gros mots, jurons, vulgarités, insultes ou propos obscènes (en français, arabe, darija tunisienne, arabizi ou anglais) ;",
    "- des propos haineux, sexuels, violents, menaçants ou discriminatoires ;",
    "- du spam, de la publicité, des liens, des numéros de téléphone ou des messages hors-sujet / bizarres / absurdes / suite aléatoire de caractères.",
    "ACCEPTE (allowed: true) uniquement si c'est un avis client normal, courtois et cohérent.",
    "",
    `Nom : ${author_name}`,
    `Ville : ${city || "(non précisée)"}`,
    `Commentaire : ${comment}`,
  ].join("\n");

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: "object",
      properties: {
        allowed: { type: "boolean" },
        reason: { type: "string" },
      },
      required: ["allowed"],
    },
  });

  return {
    allowed: result?.allowed === true,
    reason: typeof result?.reason === "string" ? result.reason : "",
  };
}