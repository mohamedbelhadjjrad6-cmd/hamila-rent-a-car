const ADMIN_EMAIL = "hamilarentcar@gmail.com";
const APP_URL = "https://hamila-drive-tunis.base44.app";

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

function rentalDetails(record) {
  const days = (() => {
    const start = new Date(`${record.start_date}T00:00:00Z`).getTime();
    const end = new Date(`${record.end_date}T00:00:00Z`).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
    return Math.max(1, Math.round((end - start) / 86400000));
  })();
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

// Prévient l'agence par e-mail à chaque nouvelle réservation et à chaque paiement confirmé.
export async function sendBookingNotification(base44, type, record) {
  const isTransfer = type === "transfert";
  const paid = record.status === "payée";
  const label = isTransfer ? "transfert" : "location";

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
    details: isTransfer ? transferDetails(record) : rentalDetails(record),
    montant: formatAmount(record.amount_total, record.currency),
    reference: record.id || "—",
    lien: isTransfer ? `${APP_URL}/admin/transferts` : `${APP_URL}/admin/reservations`,
  };

  await base44.integrations.Core.SendEmail({
    to: ADMIN_EMAIL,
    template_name: "NouvelleReservation",
    category: "transactional",
    variables,
  });

  // Confirmation envoyée au client, à l'adresse qu'il a saisie.
  const clientEmail = String(record.email || "").trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clientEmail)) {
    try {
      await base44.integrations.Core.SendEmail({
        to: clientEmail,
        template_name: "ConfirmationReservation",
        category: "transactional",
        variables: {
          titre: paid ? "Votre réservation est confirmée" : "Nous avons reçu votre demande",
          intro: paid
            ? "Votre paiement est confirmé. Voici le récapitulatif de votre réservation."
            : "Merci ! Votre demande est bien enregistrée. L'agence vous contacte pour finaliser la remise du véhicule.",
          nom: variables.nom,
          vehicule: variables.vehicule,
          details: variables.details,
          montant_label: variables.montant_label,
          montant: variables.montant,
          statut: variables.statut,
          reference: variables.reference,
          lien: `${APP_URL}/catalogue`,
        },
      });
    } catch (error) {
      console.error("E-mail de confirmation client", error?.message);
    }
  }

  // Notification en temps réel dans la boîte Gmail de l'agence.
  try {
    const { sendGmailNotification, buildNotificationHtml } = await import("@/lib/gmail-notify.server");
    await sendGmailNotification(base44, {
      subject: `HAMILA — ${variables.titre} (${variables.nom})`,
      html: buildNotificationHtml(variables),
    });
  } catch (error) {
    console.error("Notification Gmail", error?.message);
  }
}