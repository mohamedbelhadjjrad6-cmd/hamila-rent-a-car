// Paiement en dinars tunisiens via la passerelle Konnect (carte bancaire, e-DINAR, wallet).
const KONNECT_API = "https://api.konnect.network/api/v2";

function splitName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Client";
  const lastName = parts.slice(1).join(" ") || firstName;
  return { firstName, lastName };
}

// amount : montant en millimes (1 DT = 1000 millimes)
export async function initKonnectPayment({ apiKey, walletId, amount, description, orderId, fullName, phone, webhookUrl }) {
  const { firstName, lastName } = splitName(fullName);

  const response = await fetch(`${KONNECT_API}/payments/init-payment`, {
    method: "POST",
    headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      receiverWalletId: walletId,
      token: "TND",
      amount,
      type: "immediate",
      description,
      acceptedPaymentMethods: ["bank_card", "wallet", "e-DINAR"],
      addPaymentFeesToAmount: false,
      firstName,
      lastName,
      phoneNumber: phone,
      orderId,
      webhook: webhookUrl,
      theme: "light",
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.payUrl) {
    console.error("Konnect init payment error", data?.message || response.status);
    throw new Error(data?.message || "Le paiement en dinars n'a pas pu être lancé.");
  }
  return data;
}

export async function getKonnectPayment(apiKey, paymentRef) {
  const response = await fetch(`${KONNECT_API}/payments/${encodeURIComponent(paymentRef)}`, {
    headers: { "x-api-key": apiKey },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("Konnect payment details error", data?.message || response.status);
    return null;
  }
  return data?.payment || null;
}