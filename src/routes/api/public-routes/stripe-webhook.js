import { createFileRoute } from "@tanstack/react-router";
import { sendBookingNotification } from "@/lib/notify.server";

async function computeSignature(payload, timestamp, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${payload}`)
  );
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function verifySignature(payload, header, secret) {
  const parts = header.split(",").reduce((accumulator, part) => {
    const [name, value] = part.split("=");
    if (!name || !value) return accumulator;
    accumulator[name] = accumulator[name] ? `${accumulator[name]},${value}` : value;
    return accumulator;
  }, {});

  const timestamp = parts.t;
  const signatures = (parts.v1 || "").split(",").filter(Boolean);
  if (!timestamp || signatures.length === 0) return false;

  const expected = await computeSignature(payload, timestamp, secret);
  return signatures.some((signature) => signature === expected);
}

export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const { secrets } = await import("base44:runtime");
        const secret = secrets.get("STRIPE_WEBHOOK_SECRET");
        if (!secret) {
          return new Response("Webhook non configuré", { status: 500 });
        }

        const payload = await request.text();
        const signature = request.headers.get("stripe-signature");
        if (!signature || !(await verifySignature(payload, signature, secret))) {
          return new Response("Signature invalide", { status: 400 });
        }

        let event;
        try {
          event = JSON.parse(payload);
        } catch {
          return new Response("Payload invalide", { status: 400 });
        }

        const isPaidEvent =
          event.type === "checkout.session.completed" ||
          event.type === "checkout.session.async_payment_succeeded";

        if (!isPaidEvent) {
          return Response.json({ received: true });
        }

        const session = event.data?.object;
        if (!session || session.metadata?.base44_test_checkout === "true") {
          return Response.json({ received: true });
        }
        if (session.payment_status !== "paid") {
          return Response.json({ received: true });
        }

        const base44 = context.getBase44().asServiceRole;
        const transferId = session.metadata?.transfer_reservation_id;

        if (transferId) {
          let transfer;
          try {
            transfer = await base44.entities.TransferReservation.get(transferId);
          } catch (error) {
            console.error("Webhook: transfert introuvable", transferId, error?.message);
            return Response.json({ received: true });
          }

          const transferAmountMatches = Number(session.amount_total) === Number(transfer.amount_total);
          const transferCurrencyMatches =
            String(session.currency || "").toLowerCase() === String(transfer.currency || "").toLowerCase();

          if (!transferAmountMatches || !transferCurrencyMatches) {
            console.error("Webhook: montant transfert incohérent", transferId, session.amount_total, session.currency);
            return Response.json({ received: true });
          }

          if (transfer.status === "payée") {
            return Response.json({ received: true });
          }

          const paidTransfer = await base44.entities.TransferReservation.update(transfer.id, {
            status: "payée",
            stripe_session_id: session.id,
          });

          try {
            await sendBookingNotification(base44, "transfert", paidTransfer || transfer);
          } catch (error) {
            console.error("Webhook: e-mail de notification transfert", error?.message);
          }

          return Response.json({ received: true });
        }

        const reservationId = session.metadata?.reservation_id;
        if (!reservationId) {
          return Response.json({ received: true });
        }

        let reservation;
        try {
          reservation = await base44.entities.Reservation.get(reservationId);
        } catch (error) {
          console.error("Webhook: réservation introuvable", reservationId, error?.message);
          return Response.json({ received: true });
        }

        const currency = String(reservation.currency || "").toLowerCase();
        const amountMatches = Number(session.amount_total) === Number(reservation.amount_total);
        const currencyMatches = String(session.currency || "").toLowerCase() === currency;

        if (!amountMatches || !currencyMatches) {
          console.error("Webhook: montant incohérent", reservationId, session.amount_total, session.currency);
          return Response.json({ received: true });
        }

        if (reservation.status === "payée") {
          return Response.json({ received: true });
        }

        const paidReservation = await base44.entities.Reservation.update(reservation.id, {
          status: "payée",
          stripe_session_id: session.id,
        });

        try {
          await sendBookingNotification(base44, "location", paidReservation || reservation);
        } catch (error) {
          console.error("Webhook: e-mail de notification location", error?.message);
        }

        if (reservation.vehicle_id) {
          try {
            await base44.entities.Vehicle.update(reservation.vehicle_id, { available: false });
          } catch (error) {
            console.error("Webhook: véhicule non mis à jour", reservation.vehicle_id, error?.message);
          }
        }

        return Response.json({ received: true });
      },
    },
  },
});