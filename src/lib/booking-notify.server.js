const OWNER_EMAIL = "hamilarentacar@gmail.com";

function euro(cents) {
  if (typeof cents !== "number") return "—";
  return `${(cents / 100).toFixed(2).replace(".", ",")} €`;
}

function row(label, value) {
  if (!value) return "";
  return `<tr><td style="padding:6px 0;color:#6e7072;font-size:13px;">${label}</td><td style="padding:6px 0;color:#141414;font-size:13px;font-weight:600;text-align:right;">${value}</td></tr>`;
}

function layout(title, intro, rows) {
  return `<div style="background:#f2f1ee;padding:24px;font-family:Inter,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#f9f8f6;border:1px solid #d9d8d3;border-radius:6px;overflow:hidden;">
    <div style="background:#141414;color:#ffffff;padding:18px 24px;font-size:15px;font-weight:700;letter-spacing:0.04em;">
      HAMILA RENT A CAR
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 6px;font-size:18px;font-weight:700;color:#141414;">${title}</p>
      <p style="margin:0 0 16px;font-size:13px;color:#6e7072;">${intro}</p>
      <table style="width:100%;border-collapse:collapse;">${rows}</table>
    </div>
  </div>
</div>`;
}

// Envoie un récapitulatif au gérant après un paiement confirmé.
export async function notifyOwner(base44, kind, record) {
  if (!record) return;

  let subject;
  let html;

  if (kind === "transfer") {
    subject = `Nouveau transfert payé — ${record.zone_label || "Transfert"}`;
    html = layout(
      "Nouveau transfert payé",
      "Un client vient de régler un transfert aéroport en ligne.",
      [
        row("Client", record.full_name),
        row("Téléphone", record.phone),
        row("Véhicule", record.vehicle_label),
        row("Destination", record.zone_label),
        row("Sens", record.direction),
        row("Date", `${record.transfer_date || ""} ${record.transfer_time || ""}`),
        row("Passagers", record.passengers ? String(record.passengers) : ""),
        row("Montant payé", euro(record.amount_total)),
      ].join("")
    );
  } else {
    subject = `Nouvelle réservation payée — ${record.vehicle_label || "Véhicule"}`;
    html = layout(
      "Nouvelle réservation payée",
      "Un client vient de régler une location en ligne.",
      [
        row("Client", record.full_name),
        row("Téléphone", record.phone),
        row("Véhicule", record.vehicle_label),
        row("Début", record.start_date),
        row("Fin", record.end_date),
        row("Siège bébé", record.baby_seat ? "Oui" : ""),
        row("Montant payé", euro(record.amount_total)),
      ].join("")
    );
  }

  try {
    await base44.integrations.Core.SendEmail({
      to: OWNER_EMAIL,
      subject,
      html,
      category: "transactional",
    });
  } catch (error) {
    console.error("Notification gérant impossible", error?.message);
  }
}