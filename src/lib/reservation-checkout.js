import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dtToMillimes } from "@/lib/currency";
import { formatDay } from "@/lib/availability";

const PAYMENT_METHODS = ["dinars", "especes"];

const Input = z.object({
  vehicle_id: z.string().min(1).max(80),
  full_name: z.string().min(2).max(120),
  phone: z.string().min(5).max(40),
  email: z.string().trim().email().max(160),
  document_type: z.enum(["cin", "passeport"]).default("cin"),
  cin: z.string().trim().min(4).max(20),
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

    // Paiement uniquement en dinars tunisiens : montant en millimes (1 DT = 1000).
    const amount = dtToMillimes(amountDT);
    const currency = "TND";
    if (amount < 50) {
      throw new Error("Le montant à payer est trop faible. Vérifiez le tarif du véhicule.");
    }

    // Clés vérifiées avant de créer la réservation, pour ne pas laisser de demande orpheline.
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

    // Vérification automatique de la pièce, sans IA ni crédits :
    // la photo doit être un vrai fichier image lisible, et le numéro ne doit pas
    // déjà appartenir à une autre personne.
    const { verifyIdPhoto, assertDocumentNotReused } = await import("@/lib/id-check.server");
    const photoCheck = await verifyIdPhoto(serviceRole, data.id_card_uri);
    if (!photoCheck.ok) throw new Error(photoCheck.reason);
    await assertDocumentNotReused(serviceRole, { documentNumber, fullName: data.full_name });

    // Anti-abus : limite les demandes répétées depuis un même visiteur.
    const { clientThrottleKey, isThrottled, recordHit } = await import("@/lib/throttle.server");
    const visitorKey = await clientThrottleKey("location");
    const blocked =
      (await isThrottled(serviceRole, visitorKey, 10, 60 * 60 * 1000)) ||
      (await isThrottled(serviceRole, "location-global", 60, 60 * 60 * 1000));
    if (blocked) {
      throw new Error("Trop de demandes envoyées récemment. Merci de réessayer dans une heure.");
    }
    await recordHit(serviceRole, visitorKey);
    await recordHit(serviceRole, "location-global");

    const reservation = await serviceRole.entities.Reservation.create({
      vehicle_id: vehicle.id,
      vehicle_label: label,
      full_name: data.full_name.trim(),
      phone,
      email: data.email.trim(),
      cin: documentNumber,
      document_type: data.document_type,
      id_card_uri: data.id_card_uri,
      start_date: data.start_date,
      end_date: data.end_date,
      baby_seat: data.baby_seat === true,
      amount_total: amount,
      currency,
      payment_method: data.payment_method,
      status: "en attente",
    });

    const notify = async (options) => {
      try {
        const { sendBookingNotification } = await import("@/lib/notify.server");
        await sendBookingNotification(serviceRole, "location", reservation, options);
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
      await notify({ notifyClient: false });
      return { url: payment.payUrl };
    }

    throw new Error("Moyen de paiement non pris en charge.");
  });