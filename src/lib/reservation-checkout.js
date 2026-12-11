import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToEurCents, dtToMillimes, resolveEurRate } from "@/lib/currency";
import { formatDay } from "@/lib/availability";

const APP_ID = "6b127c1d98adf92949e4c93a";
const PAYMENT_METHODS = ["dinars", "especes", "euros"];

const Input = z.object({
  vehicle_id: z.string().min(1).max(80),
  full_name: z.string().min(2).max(120),
  phone: z.string().min(5).max(40),
  phone_verification_id: z.string().max(80).optional(),
  cin: z.string().regex(/^\d{8}$/),
  id_card_uri: z.string().min(10).max(400),
  start_date: z.string().min(8).max(20),
  end_date: z.string().min(8).max(20),
  baby_seat: z.boolean().optional(),
  payment_method: z.enum(PAYMENT_METHODS).default("dinars"),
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

    const base44 = context.getBase44();
    const vehicle = await base44.entities.Vehicle.get(data.vehicle_id);

    const days = countDays(data.start_date, data.end_date);
    if (days < 1) {
      throw new Error("Choisissez des dates de location valides.");
    }
    if (typeof vehicle.price_per_day !== "number" || vehicle.price_per_day <= 0) {
      throw new Error("Le tarif de ce véhicule n'est pas encore renseigné.");
    }

    const serviceRole = context.getBase44().asServiceRole;
    const { findVehicleConflict } = await import("@/lib/vehicle-bookings.server");
    const conflict = await findVehicleConflict(serviceRole, vehicle.id, data.start_date, data.end_date);
    if (conflict) {
      throw new Error(
        `Cette voiture est déjà réservée du ${formatDay(conflict.start)} au ${formatDay(conflict.end)}. Choisissez d'autres dates.`
      );
    }

    const amountDT = vehicle.price_per_day * days;
    const label = [vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "Véhicule";
    const inDinars = data.payment_method === "dinars";
    const isCash = data.payment_method === "especes";

    let amount;
    let currency;
    if (inDinars || isCash) {
      amount = dtToMillimes(amountDT);
      currency = "TND";
    } else {
      const settingsPage = await base44.entities.SiteSettings.list({ limit: 1 });
      const rate = resolveEurRate((settingsPage?.items ?? [])[0]);
      amount = dtToEurCents(amountDT, rate);
      currency = "EUR";
    }
    if (amount < 50) {
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du véhicule.");
    }

    // Clés vérifiées avant de créer la réservation, pour ne pas laisser de demande orpheline.
    let konnectKey = null;
    let konnectWallet = null;
    let stripeKey = null;
    if (inDinars) {
      konnectKey = secrets.get("KONNECT_API_KEY");
      konnectWallet = secrets.get("KONNECT_WALLET_ID");
      if (!konnectKey || !konnectWallet) {
        throw new Error("Le paiement en dinars n'est pas encore configuré.");
      }
    }
    if (!inDinars && !isCash) {
      stripeKey = secrets.get("STRIPE_SECRET_KEY");
      if (!stripeKey) {
        throw new Error("Le paiement par carte en euros n'est pas encore configuré.");
      }
    }

    const { normalizePhone } = await import("@/lib/identity");
    const phone = normalizePhone(data.phone);
    if (!phone) {
      throw new Error("Numéro de téléphone invalide : indiquez un vrai numéro tunisien à 8 chiffres.");
    }

    const { assertVerifiedPhone } = await import("@/lib/phone-otp.server");
    await assertVerifiedPhone(serviceRole, phone, data.phone_verification_id);

    const { verifyIdCard } = await import("@/lib/id-verify.server");
    await verifyIdCard(serviceRole, { id_card_uri: data.id_card_uri, cin: data.cin });

    const reservation = await base44.entities.Reservation.create({
      vehicle_id: vehicle.id,
      vehicle_label: label,
      full_name: data.full_name.trim(),
      phone,
      cin: data.cin,
      id_card_uri: data.id_card_uri,
      start_date: data.start_date,
      end_date: data.end_date,
      baby_seat: data.baby_seat === true,
      amount_total: amount,
      currency,
      payment_method: data.payment_method,
      status: "en attente",
    });

    const notify = async () => {
      try {
        const { sendBookingNotification } = await import("@/lib/notify.server");
        await sendBookingNotification(serviceRole, "location", reservation);
      } catch (error) {
        console.error("E-mail de notification location", error?.message);
      }
    };

    if (isCash) {
      await notify();
      return { url: "/reservation/succes?mode=especes" };
    }

    if (inDinars) {
      const { initKonnectPayment } = await import("@/lib/konnect.server");
      const payment = await initKonnectPayment({
        apiKey: konnectKey,
        walletId: konnectWallet,
        amount,
        description: `Location ${label} — ${days} jour${days > 1 ? "s" : ""}`,
        orderId: `location:${reservation.id}`,
        fullName: data.full_name,
        phone,
        webhookUrl: `${appUrl}/api/public-routes/konnect-webhook`,
      });
      await serviceRole.entities.Reservation.update(reservation.id, { payment_ref: payment.paymentRef });
      await notify();
      return { url: payment.payUrl };
    }

    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${appUrl}/reservation/succes?session_id={CHECKOUT_SESSION_ID}`);
    params.set("cancel_url", `${appUrl}/vehicule/${vehicle.id}`);
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", "eur");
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
        Authorization: `Bearer ${stripeKey}`,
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

    await serviceRole.entities.Reservation.update(reservation.id, { stripe_session_id: session.id });
    await notify();

    return { url: session.url };
  });