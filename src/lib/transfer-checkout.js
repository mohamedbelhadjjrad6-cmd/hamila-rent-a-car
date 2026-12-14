import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToMillimes } from "@/lib/currency";
import { formatDay } from "@/lib/availability";

const DIRECTIONS = ["arrivée", "départ", "aller-retour"];
const PAYMENT_METHODS = ["dinars", "especes"];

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
  document_type: z.enum(["cin", "passeport"]).default("cin"),
  cin: z.string().trim().min(4).max(20),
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

    // Paiement uniquement en dinars tunisiens : montant en millimes (1 DT = 1000).
    const amount = dtToMillimes(amountDT);
    const currency = "TND";
    if (amount < 50) {
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du transfert.");
    }

    let konnectKey = null;
    let konnectWallet = null;
    if (inDinars) {
      konnectKey = secrets.get("KONNECT_API_KEY");
      konnectWallet = secrets.get("KONNECT_WALLET_ID");
      if (!konnectKey || !konnectWallet) {
        throw new Error("Le paiement en dinars n'est pas encore configuré.");
      }
    }

    const { normalizePhone, normalizeDocument } = await import("@/lib/identity");
    const phone = normalizePhone(data.phone);
    if (!phone) {
      throw new Error("Numéro de téléphone invalide : indiquez un vrai numéro tunisien à 8 chiffres.");
    }

    const documentNumber = normalizeDocument(data.document_type, data.cin);
    if (!documentNumber) {
      throw new Error(
        data.document_type === "passeport"
          ? "Numéro de passeport invalide : indiquez le numéro de votre passeport."
          : "Numéro de carte d'identité invalide : 8 chiffres."
      );
    }

    // Adresse e-mail confirmée par code : vérifiée avant toute dépense de crédits.
    const { assertEmailVerified } = await import("@/lib/email-code.server");
    await assertEmailVerified(serviceRole, data.email);

    // Seules les photos envoyées depuis le site sont acceptées (aucune adresse distante).
    if (/^https?:\/\//i.test(data.id_card_uri) || !data.id_card_uri.trim()) {
      throw new Error("Photo de pièce d'identité invalide. Envoyez-la à nouveau.");
    }

    // Vérification automatique de la pièce, sans IA ni crédits.
    const { verifyIdPhoto, assertDocumentNotReused } = await import("@/lib/id-check.server");
    const photoCheck = await verifyIdPhoto(serviceRole, data.id_card_uri);
    if (!photoCheck.ok) throw new Error(photoCheck.reason);
    await assertDocumentNotReused(serviceRole, { documentNumber, fullName: data.full_name });

    // Anti-abus : limite les demandes répétées depuis un même visiteur.
    const { clientThrottleKey, isThrottled, recordHit } = await import("@/lib/throttle.server");
    const visitorKey = await clientThrottleKey("transfert");
    const blocked =
      (await isThrottled(serviceRole, visitorKey, 10, 60 * 60 * 1000)) ||
      (await isThrottled(serviceRole, "transfert-global", 60, 60 * 60 * 1000));
    if (blocked) {
      throw new Error("Trop de demandes envoyées récemment. Merci de réessayer dans une heure.");
    }
    await recordHit(serviceRole, visitorKey);
    await recordHit(serviceRole, "transfert-global");

    const transfer = await serviceRole.entities.TransferReservation.create({
      full_name: data.full_name.trim(),
      phone,
      cin: documentNumber,
      document_type: data.document_type,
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

    const notify = async (options) => {
      try {
        const { sendBookingNotification } = await import("@/lib/notify.server");
        await sendBookingNotification(serviceRole, "transfert", transfer, options);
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
      await notify({ notifyClient: false });
      return { url: payment.payUrl };
    }

    throw new Error("Moyen de paiement non pris en charge.");
  });