// L'adresse e-mail doit avoir été confirmée par le code à 6 chiffres
// avant toute création de réservation.
export async function assertEmailVerified(base44, email) {
  const page = await base44.entities.EmailCode.filter(
    { email: String(email || "").trim().toLowerCase() },
    { limit: 20 }
  );
  const items = page?.items ?? [];
  const now = Date.now();
  const verified = items.some(
    (item) => item.verified === true && new Date(item.expires_at).getTime() > now
  );
  if (!verified) {
    throw new Error("Confirmez votre adresse e-mail avec le code reçu avant de valider la réservation.");
  }
}