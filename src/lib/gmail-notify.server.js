const ADMIN_EMAIL = "hamilarentcar@gmail.com";

function utf8ToBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function toBase64Url(value) {
  return utf8ToBase64(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function row(label, value) {
  if (!value || value === "—") return "";
  return `<tr><td style="padding:6px 0;color:#6b7280;font:14px Arial,sans-serif;width:150px;">${label}</td><td style="padding:6px 0;color:#141414;font:14px Arial,sans-serif;">${value}</td></tr>`;
}

export function buildNotificationHtml(variables) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f2f1ee;padding:24px;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;">
<div style="background:#d72329;padding:18px 24px;color:#ffffff;font:700 18px Arial,sans-serif;">HAMILA RENT A CAR</div>
<div style="padding:24px;">
<h1 style="margin:0 0 8px;color:#141414;font:700 22px Arial,sans-serif;">${variables.titre}</h1>
<p style="margin:0 0 18px;color:#6b7280;font:14px Arial,sans-serif;">${variables.intro}</p>
<table style="width:100%;border-collapse:collapse;">
${row("Statut", variables.statut)}
${row("Client", variables.nom)}
${row("Téléphone", variables.telephone)}
${row("E-mail", variables.email)}
${row("CIN", variables.cin)}
${row("Véhicule", variables.vehicule)}
${row("Immatriculation", variables.immatriculation)}
${row("Détails", variables.details)}
${row("Durée", variables.jours)}
${row("Tarif", variables.tarif)}
${row(variables.montant_label, variables.montant)}
${row("Paiement", variables.paiement)}
${row("Référence", variables.reference)}
</table>
<p style="margin:24px 0 0;"><a href="${variables.lien}" style="display:inline-block;background:#d72329;color:#ffffff;padding:12px 22px;text-decoration:none;font:700 14px Arial,sans-serif;">Ouvrir dans l'admin</a></p>
</div>
<div style="padding:14px 24px;color:#6b7280;font:12px Arial,sans-serif;">Notification automatique de votre site de location.</div>
</div></body></html>`;
}

// Envoie l'e-mail depuis le compte Gmail connecté de l'agence.
export async function sendGmailNotification(base44, { subject, html }) {
  const serviceRole = base44?.asServiceRole ?? base44;

  const connection = await serviceRole.connectors.getConnection("gmail").catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!connection?.accessToken) return false;

  const message = [
    `To: ${ADMIN_EMAIL}`,
    `From: ${ADMIN_EMAIL}`,
    `Subject: =?UTF-8?B?${utf8ToBase64(subject)}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    utf8ToBase64(html).replace(/(.{76})/g, "$1\r\n"),
  ].join("\r\n");

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${connection.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: toBase64Url(message) }),
  });

  if (!response.ok) {
    console.error("Gmail notification", response.status, await response.text());
    return false;
  }
  return true;
}