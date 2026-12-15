import { sendAppEmail, bytesToBase64 } from "@/lib/gmail-send.server";

const ADMIN_EMAIL = "hamilarentcar@gmail.com";
const APP_URL = "https://hamilarentacartunisia.base44.app";

function formatDay(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
}

function formatAmount(amount, currency) {
  if (typeof amount !== "number") return "—";
  if (currency === "TND") return `${(amount / 1000).toFixed(2).replace(".", ",")} DT`;
  return `${(amount / 100).toFixed(2).replace(".", ",")} €`;
}

function countDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
  return Math.max(1, Math.round((end - start) / 86400000));
}

function paymentLabel(method) {
  if (method === "dinars") return "En ligne (Konnect, TND)";
  if (method === "especes") return "Espèces à l'agence";
  return method || "—";
}

function rentalDetails(record) {
  const days = countDays(record.start_date, record.end_date);
  const parts = [`Du ${formatDay(record.start_date)} au ${formatDay(record.end_date)}`];
  if (days) parts.push(`${days} jour${days > 1 ? "s" : ""}`);
  if (record.baby_seat) parts.push("Siège bébé");
  return parts.join(" · ");
}

function transferDetails(record) {
  return [
    `${formatDay(record.transfer_date)}${record.transfer_time ? ` à ${record.transfer_time}` : ""}`,
    record.zone_label || "Destination non précisée",
    record.direction || null,
    record.passengers ? `${record.passengers} passager${record.passengers > 1 ? "s" : ""}` : null,
    typeof record.bags === "number" ? `${record.bags} bagage${record.bags > 1 ? "s" : ""}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

// Photo de la pièce d'identité, jointe uniquement à l'e-mail de l'agence.
// Le client ne reçoit jamais l'image de sa pièce en pièce jointe.
async function idCardAttachment(base44, record) {
  const uri = String(record.id_card_uri || "").trim();
  if (!uri) return null;
  try {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 120 });
    if (!signed_url) return null;
    const response = await fetch(signed_url);
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    if (!buffer.byteLength || buffer.byteLength > 8 * 1024 * 1024) return null;
    const mimeType = String(response.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
    const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    const safeNumber = String(record.cin || "client").replace(/[^A-Za-z0-9]/g, "") || "client";
    return {
      filename: `piece-identite-${safeNumber}.${ext}`,
      mimeType,
      base64: bytesToBase64(new Uint8Array(buffer)),
    };
  } catch (error) {
    console.error("Pièce jointe pièce d'identité", error?.message);
    return null;
  }
}

// Prévient l'agence par e-mail à chaque nouvelle réservation et à chaque paiement confirmé.
export async function sendBookingNotification(base44, type, record, options = {}) {
  const isTransfer = type === "transfert";
  const paid = record.status === "payée";
  const label = isTransfer ? "transfert" : "location";

  // Immatriculation et tarif journalier, nécessaires pour établir la facture.
  let plate = "—";
  let dailyRate = null;
  if (record.vehicle_id) {
    try {
      const vehicle = await base44.entities.Vehicle.get(record.vehicle_id);
      plate = vehicle?.plate || "—";
      if (typeof vehicle?.price_per_day === "number") dailyRate = vehicle.price_per_day;
    } catch (error) {
      console.error("Véhicule de la réservation", error?.message);
    }
  }
  const days = isTransfer ? null : countDays(record.start_date, record.end_date);

  const variables = {
    titre: paid ? `Nouveau ${label} payé` : `Nouvelle demande de ${label}`,
    intro: paid
      ? "Paiement confirmé sur le site. Voici le détail à traiter."
      : "Demande enregistrée sur le site, paiement encore en attente.",
    statut: paid ? "Payée" : "En attente de paiement",
    montant_label: paid ? "Montant payé" : "Montant à payer",
    nom: record.full_name || "—",
    telephone: record.phone || "—",
    email: record.email || "—",
    vehicule: record.vehicle_label || "—",
    immatriculation: plate,
    cin: record.cin || "—",
    piece: `${record.document_type === "passeport" ? "Passeport" : "Carte d'identité"} — ${record.cin || "—"}`,
    details: isTransfer ? transferDetails(record) : rentalDetails(record),
    jours: days ? `${days} jour${days > 1 ? "s" : ""}` : "—",
    tarif: dailyRate ? `${dailyRate} DT / jour` : "—",
    montant: formatAmount(record.amount_total, record.currency),
    paiement: paymentLabel(record.payment_method),
    reference: record.id || "—",
    lien: isTransfer ? `${APP_URL}/admin/transferts` : `${APP_URL}/admin/reservations`,
  };

  // La photo de la pièce part avec l'e-mail de l'agence (jamais avec celui du client).
  const attachment = await idCardAttachment(base44, record);

  await sendAppEmail(base44, {
    to: ADMIN_EMAIL,
    subject: variables.titre,
    attachment,
    lines: [
      ["Client", variables.nom],
      ["Téléphone", variables.telephone],
      ["E-mail", variables.email],
      ["Pièce d'identité", variables.piece],
      ["Photo de la pièce", attachment ? "Ci-jointe" : "Non disponible"],
      ["Véhicule", variables.vehicule],
      ["Immatriculation", variables.immatriculation],
      ["Détails", variables.details],
      ["Durée", variables.jours],
      ["Tarif journalier", variables.tarif],
      [variables.montant_label, variables.montant],
      ["Paiement", variables.paiement],
      ["Statut", variables.statut],
      ["Référence", variables.reference],
    ],
  });

  // Facture envoyée au client, à l'adresse qu'il a saisie.
  // Pas de facture avant le paiement en ligne : elle part dès le paiement confirmé.
  const clientEmail = String(record.email || "").trim();
  if (options.notifyClient !== false && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clientEmail)) {
    const created = record.created_date ? new Date(record.created_date) : new Date();
    const numero = `HAM-${created.toISOString().slice(0, 10).replace(/-/g, "")}-${String(record.id || "")
      .slice(-6)
      .toUpperCase()}`;
    try {
      const facture = {
          numero,
          date: formatDay(created.toISOString()),
          titre: paid ? "Votre facture" : "Votre demande de réservation",
          intro: paid
            ? "Votre paiement est confirmé. Voici votre facture et le récapitulatif de votre réservation."
            : "Votre demande est bien enregistrée. Voici le récapitulatif ; le montant se règle à l'agence lors de la remise du véhicule.",
          nom: variables.nom,
          email: variables.email,
          telephone: variables.telephone,
          cin: variables.cin,
          piece: variables.piece,
          vehicule: variables.vehicule,
          immatriculation: variables.immatriculation,
          details: variables.details,
          jours: variables.jours,
          tarif: variables.tarif,
          montant: variables.montant,
          paiement: variables.paiement,
          statut: variables.statut,
          lien: `${APP_URL}/catalogue`,
      };
      await sendAppEmail(base44, {
        to: clientEmail,
        subject: `Votre facture ${numero} — HAMILA RENT A CAR`,
        lines: [
          ["Facture n°", numero],
          ["Date", facture.date],
          ["Client", facture.nom],
          ["E-mail", facture.email],
          ["Téléphone", facture.telephone],
          ["Pièce d'identité", facture.piece],
          ["Véhicule", facture.vehicule],
          ["Immatriculation", facture.immatriculation],
          ["Période", facture.details],
          ["Durée", facture.jours],
          ["Tarif journalier", facture.tarif],
          ["Montant total", facture.montant],
          ["Paiement", facture.paiement],
          ["Statut", facture.statut],
        ],
      });
    } catch (error) {
      console.error("Facture client", error?.message);
    }
  }

}