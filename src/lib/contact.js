// Coordonnées de l'agence. Ces valeurs sont remplacées par celles enregistrées
// dans l'espace administrateur (Réglages) dès qu'elles existent.
export const DEFAULT_CONTACT = {
  phone: "+216 00 000 000",
  whatsapp: "21600000000",
  facebook: "https://www.facebook.com/profile.php?id=61557569251175",
};

export function telHref(phone) {
  return `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
}

export function whatsappHref(number, message) {
  const digits = String(number || "").replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}