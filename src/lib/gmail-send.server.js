// Envoi des e-mails de l'agence depuis le compte Gmail connecté.
// Utilisé en secours quand l'envoi intégré refuse une adresse extérieure
// (aucun domaine vérifié sur l'app).
function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64Url(base64) {
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function escapeHtml(value) {
  return String(value ?? "—").replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}

export function buildHtml(subject, lines) {
  const rows = lines
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#6e7072;font-size:11px;text-transform:uppercase;letter-spacing:1px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 0;font-weight:600;font-size:15px;">${escapeHtml(value)}</td></tr>`
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f2f1ee;font-family:Inter,Arial,sans-serif;color:#141414;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;">
<div style="background:#141414;padding:20px 28px;color:#ffffff;font-weight:700;letter-spacing:2px;font-size:14px;">HAMILA RENT A CAR</div>
<div style="padding:32px 28px;">
<h1 style="font-size:22px;margin:0 0 20px;line-height:1.3;">${escapeHtml(subject)}</h1>
<table style="width:100%;border-collapse:collapse;">${rows}</table>
</div>
<div style="padding:16px 28px;background:#f9f8f6;color:#6e7072;font-size:12px;">HAMILA RENT A CAR — message automatique</div>
</div></body></html>`;
}

export function bytesToBase64(bytes) {
  return toBase64(bytes);
}

// Les lignes base64 ne doivent pas dépasser 76 caractères (norme MIME).
function wrapBase64(value) {
  return String(value || "").replace(/(.{76})/g, "$1\r\n");
}

function buildMime({ to, subject, html, attachment, encoder }) {
  const headers = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${toBase64(encoder.encode(subject))}?=`,
    "MIME-Version: 1.0",
  ];
  const htmlBody = wrapBase64(toBase64(encoder.encode(html)));

  if (!attachment?.base64) {
    return [...headers, 'Content-Type: text/html; charset="UTF-8"', "Content-Transfer-Encoding: base64", "", htmlBody].join(
      "\r\n"
    );
  }

  const boundary = `hamila-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return [
    ...headers,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    htmlBody,
    `--${boundary}`,
    `Content-Type: ${attachment.mimeType || "image/jpeg"}; name="${attachment.filename}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${attachment.filename}"`,
    "",
    wrapBase64(attachment.base64),
    `--${boundary}--`,
  ].join("\r\n");
}

export async function sendGmail(base44, { to, subject, html, attachment }) {
  const client = base44.asServiceRole ?? base44;
  const { accessToken } = await client.connectors.getConnection("gmail");
  const encoder = new TextEncoder();
  const mime = buildMime({ to, subject, html, attachment, encoder });
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: base64Url(toBase64(encoder.encode(mime))) }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Gmail ${response.status}: ${detail.slice(0, 180)}`);
  }
  return true;
}

// Envoi exclusivement via le compte Gmail connecté de l'agence :
// aucun appel à l'intégration payante SendEmail, donc aucun crédit consommé.
export async function sendAppEmail(base44, { to, subject, lines, attachment }) {
  try {
    await sendGmail(base44, { to, subject, html: buildHtml(subject, lines || []), attachment });
    return { ok: true, via: "gmail" };
  } catch (error) {
    console.error("Gmail", error?.message);
    return { ok: false, error: error?.message };
  }
}