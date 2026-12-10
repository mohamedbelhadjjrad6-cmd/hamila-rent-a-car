import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToEurCents, resolveEurRate } from "@/lib/currency";

const APP_ID = "6b127c1d98adf92949e4c93a";
const CURRENCY = "eur";
const DIRECTIONS = ["arrivée", "départ", "aller-retour"];

const Input = z.object({
  vehicle_id: z.string().min(1).max(80).optional(),
  zone_id: z.string().min(1).max(80),
  direction: z.enum(DIRECTIONS),
  transfer_date: z.string().min(8).max(20),
  transfer_time: z.string().min(3).max(10),
  passengers: z.number().int().min(1).max(8),
  bags: z.number().int().min(0).max(20).optional(),
  full_name: z.string().min(2).max(120),
  phone: z.string().min(5).max(40),
  email: z.string().email().max(160),
});

export const createTransferCheckout = createServerFn({ method: "POST" })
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
    const zone = await base44.entities.TransferZone.get(data.zone_id);
    if (!zone || typeof zone.price !== "number" || zone.price <= 0) {
      throw new Error("Le tarif de ce transfert n'est pas encore renseigné.");
    }
    let vehicle = null;
    if (data.vehicle_id) {
      vehicle = await base44.entities.Vehicle.get(data.vehicle_id);
      if (!vehicle || vehicle.available === false) {
        throw new Error("Cette voiture est louée : choisissez une voiture disponible.");
      }
    }
    const vehicleLabel = vehicle ? `${vehicle.brand ?? ""} ${vehicle.model ?? ""}`.trim() : "";

    const trips = data.direction === "aller-retour" ? 2 : 1;
    const settingsPage = await base44.entities.SiteSettings.list({ limit: 1 });
    const rate = resolveEurRate((settingsPage?.items ?? [])[0]);
    const amountDT = zone.price * trips;
    const amount = dtToEurCents(amountDT, rate);
    if (amount < 50) {
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du transfert.");
    }

    const transfer = await base44.entities.TransferReservation.create({
      full_name: data.full_name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim(),
      vehicle_id: vehicle?.id,
      vehicle_label: vehicleLabel || undefined,
      zone_id: zone.id,
      zone_label: zone.name,
      direction: data.direction,
      transfer_date: data.transfer_date,
      transfer_time: data.transfer_time,
      passengers: data.passengers,
      bags: data.bags ?? 0,
      amount_total: amount,
      currency: CURRENCY.toUpperCase(),
      status: "en attente",
    });

    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${appUrl}/transfert/succes?session_id={CHECKOUT_SESSION_ID}`);
    params.set("cancel_url", vehicle ? `${appUrl}/vehicule/${vehicle.id}` : `${appUrl}/contact`);
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", CURRENCY);
    params.set("line_items[0][price_data][unit_amount]", String(amount));
    params.set(
      "line_items[0][price_data][product_data][name]",
      vehicleLabel
        ? `Transfert aéroport ${vehicleLabel} — ${zone.name} (${data.direction})`
        : `Transfert aéroport — ${zone.name} (${data.direction})`
    );
    params.set("line_items[0][price_data][product_data][description]", `Prix affiché : ${amountDT} DT`);
    params.set("metadata[transfer_reservation_id]", transfer.id);
    params.set("metadata[base44_app_id]", APP_ID);

    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `transfer-${transfer.id}`,
        "Stripe-Version": "2025-10-29.clover",
      },
      body: params.toString(),
    });

    const session = await response.json();
    if (!response.ok) {
      console.error("Stripe transfer checkout error", session?.error?.message);
      throw new Error(session?.error?.message || "Le paiement n'a pas pu être lancé.");
    }

    const serviceRole = context.getBase44().asServiceRole;
    await serviceRole.entities.TransferReservation.update(transfer.id, { stripe_session_id: session.id });

    try {
      const { sendBookingNotification } = await import("@/lib/notify.server");
      await sendBookingNotification(serviceRole, "transfert", transfer);
    } catch (error) {
      console.error("E-mail de notification transfert", error?.message);
    }

    return { url: session.url };
  });