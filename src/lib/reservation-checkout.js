import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToEurCents, resolveEurRate } from "@/lib/currency";

const APP_ID = "6b127c1d98adf92949e4c93a";
const CURRENCY = "eur";

const Input = z.object({
  vehicle_id: z.string().min(1).max(80),
  full_name: z.string().min(2).max(120),
  phone: z.string().min(5).max(40),
  start_date: z.string().min(8).max(20),
  end_date: z.string().min(8).max(20),
  baby_seat: z.boolean().optional(),
});

function countDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.max(1, Math.round((end - start) / 86400000));
}

export const createReservationCheckout = createServerFn({ method: "POST" })
  .validator(Input)
  .handler(async ({ data, context }) => {
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const { secrets } = await import("base44:runtime");

    const appUrl = getRequestHeader("base44-api-url");
    if (!appUrl) {
      throw new Error("Paiement indisponible pour le moment. Réessayez plus tard.");
    }

    const secretKey = secrets.get("STRIPE_SECRET_KEY");
    if (!secretKey) {
      throw new Error("Le paiement en ligne n'est pas encore configuré.");
    }

    const base44 = context.getBase44();
    const vehicle = await base44.entities.Vehicle.get(data.vehicle_id);

    const days = countDays(data.start_date, data.end_date);
    if (days < 1) {
      throw new Error("Choisissez des dates de location valides.");
    }
    if (typeof vehicle.price_per_day !== "number" || vehicle.price_per_day <= 0) {
      throw new Error("Le tarif de ce véhicule n'est pas encore renseigné.");
    }

    const settingsPage = await base44.entities.SiteSettings.list({ limit: 1 });
    const rate = resolveEurRate((settingsPage?.items ?? [])[0]);
    const amountDT = vehicle.price_per_day * days;
    const amount = dtToEurCents(amountDT, rate);
    if (amount < 50) {
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du véhicule.");
    }
    const label = [vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "Véhicule";

    const reservation = await base44.entities.Reservation.create({
      vehicle_id: vehicle.id,
      vehicle_label: label,
      full_name: data.full_name.trim(),
      phone: data.phone.trim(),
      start_date: data.start_date,
      end_date: data.end_date,
      baby_seat: data.baby_seat === true,
      amount_total: amount,
      currency: CURRENCY.toUpperCase(),
      status: "en attente",
    });

    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${appUrl}/reservation/succes?session_id={CHECKOUT_SESSION_ID}`);
    params.set("cancel_url", `${appUrl}/vehicule/${vehicle.id}`);
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", CURRENCY);
    params.set("line_items[0][price_data][unit_amount]", String(amount));
    params.set(
      "line_items[0][price_data][product_data][name]",
      `Location ${label} — ${days} jour${days > 1 ? "s" : ""}`
    );
    params.set("line_items[0][price_data][product_data][description]", `Prix affiché : ${amountDT} DT`);
    params.set("metadata[reservation_id]", reservation.id);
    params.set("metadata[vehicle_id]", vehicle.id);
    params.set("metadata[base44_app_id]", APP_ID);

    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `reservation-${reservation.id}`,
        "Stripe-Version": "2025-10-29.clover",
      },
      body: params.toString(),
    });

    const session = await response.json();
    if (!response.ok) {
      console.error("Stripe checkout error", session?.error?.message);
      throw new Error(session?.error?.message || "Le paiement n'a pas pu être lancé.");
    }

    const serviceRole = context.getBase44().asServiceRole;
    await serviceRole.entities.Reservation.update(reservation.id, { stripe_session_id: session.id });

    try {
      const { sendBookingNotification } = await import("@/lib/notify.server");
      await sendBookingNotification(serviceRole, "location", reservation);
    } catch (error) {
      console.error("E-mail de notification location", error?.message);
    }

    return { url: session.url };
  });