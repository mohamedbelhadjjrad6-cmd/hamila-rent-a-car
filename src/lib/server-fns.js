import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const vehicleFilters = z.object({
  brand: z.string().max(80).optional(),
  model: z.string().max(80).optional(),
  fuel: z.string().max(40).optional(),
  transmission: z.string().max(40).optional(),
  yearMin: z.number().optional(),
  priceMax: z.number().optional(),
  onlyAvailable: z.boolean().optional(),
  limit: z.number().min(1).max(300).optional(),
});

export const listVehicles = createServerFn({ method: "GET" })
  .validator(vehicleFilters)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const query = {};
    if (data.brand) query.brand = data.brand;
    if (data.model) query.model = data.model;
    if (data.fuel) query.fuel = data.fuel;
    if (data.transmission) query.transmission = data.transmission;
    if (typeof data.yearMin === "number") query.year = { $gte: data.yearMin };
    if (typeof data.priceMax === "number") query.price_per_day = { $lte: data.priceMax };
    if (data.onlyAvailable) query.available = true;

    const page = await base44.entities.Vehicle.filter(query, {
      sort: "-created_date",
      limit: data.limit ?? 60,
    });
    return page?.items ?? page ?? [];
  });

export const getVehicle = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    try {
      return await context.getBase44().entities.Vehicle.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

// Toutes les voitures identiques (même marque + modèle), pour choisir la couleur
// sur une seule fiche véhicule.
export const getVehicleVariants = createServerFn({ method: "GET" })
  .validator(z.object({ brand: z.string().min(1).max(80), model: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const page = await context
      .getBase44()
      .entities.Vehicle.filter({ brand: data.brand, model: data.model }, { limit: 20 });
    const items = page?.items ?? page ?? [];
    return items.map((item) => ({
      id: item.id,
      color: item.color ?? null,
      plate: item.plate ?? null,
      price_per_day: typeof item.price_per_day === "number" ? item.price_per_day : null,
      available: item.available !== false,
    }));
  });

export const getUnavailableVehicleIds = createServerFn({ method: "GET" })
  .validator(z.object({ start: z.string().min(4).max(20), end: z.string().min(4).max(20) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const { periodOverlaps } = await import("@/lib/availability");
    const [rentalsPage, transfersPage] = await Promise.all([
      base44.entities.Reservation.filter({ status: { $ne: "annulée" } }, { limit: 500 }),
      base44.entities.TransferReservation.filter({ status: { $ne: "annulée" } }, { limit: 500 }),
    ]);

    const ids = new Set();
    for (const item of rentalsPage?.items ?? []) {
      if (item.vehicle_id && periodOverlaps(item.start_date, item.end_date, data.start, data.end)) {
        ids.add(item.vehicle_id);
      }
    }
    for (const item of transfersPage?.items ?? []) {
      if (item.vehicle_id && periodOverlaps(item.transfer_date, item.transfer_date, data.start, data.end)) {
        ids.add(item.vehicle_id);
      }
    }
    return [...ids];
  });

export const getVehicleBookings = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const { listVehicleBookings } = await import("@/lib/vehicle-bookings.server");
    return listVehicleBookings(context.getBase44().asServiceRole, data.id);
  });

export const getVehicleFacets = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Vehicle.list({ sort: "-created_date", limit: 300 });
  const items = page?.items ?? page ?? [];
  const unique = (key) =>
    [...new Set(items.map((item) => item[key]).filter((value) => value !== null && value !== undefined && value !== ""))].sort();
  const prices = items.map((item) => item.price_per_day).filter((value) => typeof value === "number");
  const years = items.map((item) => item.year).filter((value) => typeof value === "number");

  return {
    brands: unique("brand"),
    models: unique("model"),
    years: [...new Set(years)].sort((a, b) => b - a),
    maxPrice: prices.length ? Math.max(...prices) : null,
    count: items.length,
  };
});

export const listTransferZones = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context
    .getBase44()
    .entities.TransferZone.filter({ active: true }, { sort: "price", limit: 100 });
  return page?.items ?? page ?? [];
});

export const listCompetitorPrices = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context
    .getBase44()
    .entities.CompetitorPrice.list({ sort: "-created_date", limit: 300 });
  return page?.items ?? page ?? [];
});

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.SiteSettings.list({ limit: 1 });
  const items = page?.items ?? page ?? [];
  return items[0] ?? null;
});

// Veille concurrentielle automatique : recherche les agences autour de Msaken
// et repositionne les tarifs. Réservé aux administrateurs.
export const researchCompetitorPrices = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    const { runCompetitorResearch } = await import("@/lib/competitor-research.server");
    return runCompetitorResearch(context.getBase44());
  });

export const listReviews = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Review.list({
    sort: "-created_date",
    limit: 30,
  });
  return page?.items ?? page ?? [];
});

const ReviewInput = z.object({
  author_name: z.string().trim().min(2).max(60),
  city: z.string().trim().max(60).optional().default(""),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(400),
});

export const submitReview = createServerFn({ method: "POST" })
  .validator(ReviewInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const serviceRole = context.getBase44().asServiceRole;
    const { clientThrottleKey, isThrottled, recordHit } = await import("@/lib/throttle.server");

    // Un seul avis par client : nom déjà utilisé, ou déjà un avis depuis ce navigateur.
    const reviewsPage = await serviceRole.entities.Review.list({ sort: "-created_date", limit: 300 });
    const reviews = reviewsPage?.items ?? reviewsPage ?? [];
    const normalizedName = data.author_name.trim().toLowerCase();
    if (reviews.some((item) => String(item.author_name || "").trim().toLowerCase() === normalizedName)) {
      return { ok: false, error: "Vous avez déjà publié un avis. Merci !" };
    }

    const visitorKey = await clientThrottleKey("review");
    if (await isThrottled(serviceRole, visitorKey, 1, 24 * 60 * 60 * 1000)) {
      return { ok: false, error: "Vous avez déjà publié un avis. Merci !" };
    }
    if (await isThrottled(serviceRole, "review-global", 20, 60 * 60 * 1000)) {
      return { ok: false, error: "Trop d'avis envoyés récemment. Merci de réessayer plus tard." };
    }
    await recordHit(serviceRole, visitorKey);
    await recordHit(serviceRole, "review-global");

    const { moderateReview } = await import("@/lib/review-moderation.server");
    const verdict = await moderateReview(base44, data);
    if (!verdict.allowed) {
      return {
        ok: false,
        error: "Votre avis contient des propos inappropriés ou non pertinents et ne peut pas être publié.",
      };
    }
    const review = await base44.asServiceRole.entities.Review.create({
      author_name: data.author_name,
      city: data.city || "",
      rating: data.rating,
      comment: data.comment,
    });
    return { ok: true, review };
  });