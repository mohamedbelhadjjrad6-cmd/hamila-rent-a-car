import { createFileRoute } from "@tanstack/react-router";

const SUCCESS_PATHS = {
  location: "/reservation/succes",
  transfert: "/transfert/succes",
};

// Konnect notifie ce point d'entrée en GET avec ?payment_ref=… puis redirige le client ici.
export const Route = createFileRoute("/api/public-routes/konnect-webhook")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const paymentRef = url.searchParams.get("payment_ref");
        const appUrl = request.headers.get("base44-api-url") || url.origin;
        const { secrets } = await import("base44:runtime");
        const apiKey = secrets.get("KONNECT_API_KEY");

        if (!paymentRef || !apiKey) {
          console.error("Konnect webhook: référence ou clé manquante");
          return Response.redirect(`${appUrl}/`, 302);
        }

        const { getKonnectPayment } = await import("@/lib/konnect.server");
        const payment = await getKonnectPayment(apiKey, paymentRef).catch(() => null);

        const [type, recordId] = String(payment?.orderId || "").split(":");
        const successPath = SUCCESS_PATHS[type];
        if (!payment || payment.status !== "completed" || !successPath || !recordId) {
          console.error("Konnect webhook: paiement non confirmé", paymentRef, payment?.status);
          return Response.redirect(`${appUrl}${successPath || "/"}?mode=echec`, 302);
        }

        const base44 = context.getBase44().asServiceRole;
        const entity =
          type === "location" ? base44.entities.Reservation : base44.entities.TransferReservation;

        const record = await entity.get(recordId).catch(() => null);
        if (!record) {
          console.error("Konnect webhook: réservation introuvable", recordId);
          return Response.redirect(`${appUrl}${successPath}?mode=echec`, 302);
        }

        const expected = typeof record.amount_total === "number" ? record.amount_total : null;
        const paid = typeof payment.reachedAmount === "number" ? payment.reachedAmount : payment.amount;
        if (expected !== null && typeof paid === "number" && paid < expected) {
          console.error("Konnect webhook: montant insuffisant", recordId, paid, expected);
          return Response.redirect(`${appUrl}${successPath}?mode=echec`, 302);
        }

        if (record.status !== "payée") {
          await entity.update(recordId, { status: "payée", payment_ref: paymentRef });
          if (type === "location" && record.vehicle_id) {
            await base44.entities.Vehicle.update(record.vehicle_id, { available: false });
          }
          try {
            const { sendBookingNotification } = await import("@/lib/notify.server");
            await sendBookingNotification(base44, type, {
              ...record,
              status: "payée",
              payment_ref: paymentRef,
            });
          } catch (error) {
            console.error("E-mail de notification Konnect", error?.message);
          }
        }

        return Response.redirect(`${appUrl}${successPath}`, 302);
      },
    },
  },
});