// Coordonnées de l'agence. Ces valeurs sont remplacées par celles enregistrées
// dans l'espace administrateur (Réglages) dès qu'elles existent.
export const DEFAULT_CONTACT = {
  phone: "+216 20 444 392",
  phoneSecondary: "+216 24 940 005",
  whatsapp: "21620444392",
  facebook: "https://www.facebook.com/profile.php?id=61557569251175",
  address: "",
  map: "https://maps.google.com/?q=35.7346146,10.5765429",
};

// Transforme un lien Google Maps en adresse affichable dans une carte intégrée.
export function mapEmbedHref(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const query = parsed.searchParams.get("q") || parsed.searchParams.get("query");
    if (!query) return null;
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
  } catch {
    return null;
  }
}

export function telHref(phone) {
  return `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
}

export function whatsappHref(number, message) {
  const digits = String(number || "").replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}