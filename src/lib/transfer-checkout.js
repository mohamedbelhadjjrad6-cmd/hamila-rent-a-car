import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToEurCents, dtToMillimes, resolveEurRate } from "@/lib/currency";
import { formatDay } from "@/lib/availability";

const APP_ID = "6b127c1d98adf92949e4c93a";
const DIRECTIONS = ["arrivée", "départ", "aller-retour"];
const PAYMENT_METHODS = ["dinars", "especes", "euros"];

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
  phone_verification_id: z.string().max(80).optional(),
  cin: z.string().regex(/^\d{8}$/),
  id_card_uri: z.string().min(10).max(400),
  email: z.string().email().max(160),
  payment_method: z.enum(PAYMENT_METHODS).default("dinars"),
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

    const serviceRole = context.getBase44().asServiceRole;
    if (vehicle) {
      const { findVehicleConflict } = await import("@/lib/vehicle-bookings.server");
      const conflict = await findVehicleConflict(serviceRole, vehicle.id, data.transfer_date, data.transfer_date);
      if (conflict) {
        throw new Error(
          `Cette voiture n'est pas disponible le ${formatDay(data.transfer_date)} : elle est déjà réservée. Choisissez une autre date.`
        );
      }
    }

    const trips = data.direction === "aller-retour" ? 2 : 1;
    const amountDT = zone.price * trips;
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
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du transfert.");
    }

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

    const transfer = await base44.entities.TransferReservation.create({
      full_name: data.full_name.trim(),
      phone,
      cin: data.cin,
      id_card_uri: data.id_card_uri,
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
      currency,
      payment_method: data.payment_method,
      status: "en attente",
    });

    const notify = async () => {
      try {
        const { sendBookingNotification } = await import("@/lib/notify.server");
        await sendBookingNotification(serviceRole, "transfert", transfer);
      } catch (error) {
        console.error("E-mail de notification transfert", error?.message);
      }
    };

    if (isCash) {
      await notify();
      return { url: "/transfert/succes?mode=especes" };
    }

    if (inDinars) {
      const { initKonnectPayment } = await import("@/lib/konnect.server");
      const payment = await initKonnectPayment({
        apiKey: konnectKey,
        walletId: konnectWallet,
        amount,
        description: `Transfert aéroport — ${zone.name} (${data.direction})`,
        orderId: `transfert:${transfer.id}`,
        fullName: data.full_name,
        phone,
        webhookUrl: `${appUrl}/api/public-routes/konnect-webhook`,
      });
      await serviceRole.entities.TransferReservation.update(transfer.id, { payment_ref: payment.paymentRef });
      await notify();
      return { url: payment.payUrl };
    }

    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${appUrl}/transfert/succes?session_id={CHECKOUT_SESSION_ID}`);
    params.set("cancel_url", vehicle ? `${appUrl}/vehicule/${vehicle.id}` : `${appUrl}/transfert`);
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", "eur");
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
        Authorization: `Bearer ${stripeKey}`,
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

    await serviceRole.entities.TransferReservation.update(transfer.id, { stripe_session_id: session.id });
    await notify();

    return { url: session.url };
  });