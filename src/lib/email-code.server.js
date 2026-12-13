// Un code n'est enregistré que s'il a pu être réellement envoyé : sans envoi,
// la réservation reste possible et l'agence confirme l'adresse elle-même.
export async function assertEmailVerified(base44, email) {
  const page = await base44.entities.EmailCode.filter(
    { email: String(email || "").trim().toLowerCase() },
    { limit: 20 }
  );
  const items = page?.items ?? [];
  if (items.length === 0) return;
  const now = Date.now();
  const verified = items.some(
    (item) => item.verified === true && new Date(item.expires_at).getTime() > now
  );
  if (!verified) {
    throw new Error("Confirmez votre adresse e-mail avec le code reçu avant de réserver.");
  }
}