import { secrets } from "base44:runtime";

export function smsConfigured() {
  return Boolean(
    secrets.get("TWILIO_ACCOUNT_SID") &&
      secrets.get("TWILIO_AUTH_TOKEN") &&
      secrets.get("TWILIO_FROM_NUMBER")
  );
}

export async function hashCode(phone, code) {
  const data = new TextEncoder().encode(`${phone}:${code}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sendSms(to, body) {
  const sid = secrets.get("TWILIO_ACCOUNT_SID");
  const token = secrets.get("TWILIO_AUTH_TOKEN");
  const from = secrets.get("TWILIO_FROM_NUMBER");

  const params = new URLSearchParams({ To: `+${to}`, From: from, Body: body });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    console.error("Envoi SMS Twilio", payload?.message);
    throw new Error("L'envoi du SMS a échoué. Vérifiez le numéro et réessayez.");
  }
}

// La vérification par SMS est obligatoire : aucun numéro non confirmé ne réserve.
export async function assertVerifiedPhone(serviceRole, phone, verificationId) {
  if (!smsConfigured()) {
    throw new Error(
      "La vérification par SMS n'est pas encore activée. Contactez-nous pour finaliser votre réservation."
    );
  }

  if (!verificationId) {
    throw new Error("Vérifiez votre numéro de téléphone par SMS avant de réserver.");
  }

  let record = null;
  try {
    record = await serviceRole.entities.PhoneVerification.get(verificationId);
  } catch {
    record = null;
  }

  if (!record || record.verified !== true || record.phone !== phone) {
    throw new Error("Numéro de téléphone non vérifié. Renvoyez le code SMS.");
  }

  const created = new Date(record.created_date).getTime();
  if (!Number.isFinite(created) || Date.now() - created > 60 * 60 * 1000) {
    throw new Error("La vérification du numéro a expiré. Renvoyez le code SMS.");
  }
}