import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  getSiteSettings,
  getVehicle,
  getVehicleBookings,
  getVehicleVariants,
  getUnavailableVehicleIds,
} from "@/lib/server-fns";
import VehicleAvailability from "@/components/site/VehicleAvailability";
import VehicleGallery from "@/components/site/VehicleGallery";
import SpecGrid from "@/components/site/SpecGrid";
import VehicleContact from "@/components/site/VehicleContact";
import BookingForm from "@/components/site/BookingForm";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { useIsNativeApp } from "@/lib/nativeApp";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/vehicule/$vehicleId")({
  validateSearch: (search) => ({
    start: typeof search.start === "string" && search.start ? search.start : undefined,
    end: typeof search.end === "string" && search.end ? search.end : undefined,
  }),
  loaderDeps: ({ search }) => ({ start: search.start, end: search.end }),
  loader: async ({ params, deps }) => {
    const [vehicle, bookings] = await Promise.all([
      getVehicle({ data: { id: params.vehicleId } }),
      getVehicleBookings({ data: { id: params.vehicleId } }),
    ]);
    if (!vehicle) throw notFound();
    const [variants, bookedIds] = await Promise.all([
      getVehicleVariants({ data: { brand: vehicle.brand, model: vehicle.model } }),
      deps.start && deps.end
        ? getUnavailableVehicleIds({ data: { start: deps.start, end: deps.end } })
        : Promise.resolve([]),
    ]);
    return {
      vehicle,
      bookings,
      variants: variants.map((variant) => ({
        ...variant,
        available: variant.available && !bookedIds.includes(variant.id),
      })),
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${vehicleTitle(loaderData?.vehicle)} — HAMILA RENT A CAR` },
      { name: "description", content: `Location de ${vehicleTitle(loaderData?.vehicle)} en Tunisie — tarif journalier et disponibilité.` },
    ],
  }),
  component: VehiclePage,
});

const SWATCHES = {
  bleu: "#1a4d8d",
  noir: "#111111",
  blanc: "#f4f4f4",
  gris: "#8a8a8a",
  rouge: "#b3261e",
  vert: "#2f6b3a",
  beige: "#d8cbb4",
};

function swatch(color) {
  if (!color) return null;
  const key = color.toLowerCase();
  const match = Object.keys(SWATCHES).find((name) => key.startsWith(name));
  return match ? SWATCHES[match] : null;
}

function VehiclePage() {
  const { vehicle, bookings: initialBookings, variants = [] } = Route.useLoaderData();
  const { start, end } = Route.useSearch();
  const native = useIsNativeApp();
  const [bookings, setBookings] = useState(initialBookings);
  const [refreshing, setRefreshing] = useState(false);
  const [selection, setSelection] = useState({ start: start || "", end: end || "" });
  const fetchBookings = useServerFn(getVehicleBookings);

  const refreshAvailability = async () => {
    setRefreshing(true);
    try {
      const next = await fetchBookings({ data: { id: vehicle.id } });
      setBookings(next);
      toast.success("Disponibilité mise à jour");
    } catch {
      toast.error("Impossible de vérifier la disponibilité, réessayez.");
    } finally {
      setRefreshing(false);
    }
  };

  const title = vehicleTitle(vehicle);
  const price = formatDT(vehicle.price_per_day);

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1440px] px-5 py-10 md:px-10 md:py-14 md:pb-14",
        native ? "pb-[calc(9rem_+_66px)]" : "pb-28"
      )}
    >
      <Link to="/catalogue" className="label-mono text-[10px] transition-colors hover:text-foreground">
        ← Retour au catalogue
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <VehicleGallery photos={vehicle.photos ?? []} videos={vehicle.videos ?? []} title={title} />

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={
                vehicle.available
                  ? "border border-foreground/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground"
                  : "border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
              }
            >
              {vehicle.available ? "Disponible" : "Loué"}
            </span>
            {vehicle.color ? (
              <span className="border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {vehicle.color}
              </span>
            ) : null}
          </div>

          <h1 className="mt-5 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-foreground">
            {title}
          </h1>

          <p className="mt-4 font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
            {price ? (
              <>
                {price}
                <span className="label-mono ml-2 text-[10px]">/ jour</span>
              </>
            ) : (
              <span className="text-muted-foreground">Prix non renseigné</span>
            )}
          </p>

          {variants.length > 1 ? (
            <div className="mt-8">
              <p className="label-mono text-[10px]">Choisissez votre voiture</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const active = variant.id === vehicle.id;
                  const free = variant.available !== false;
                  return (
                    <Link
                      key={variant.id}
                      to="/vehicule/$vehicleId"
                      params={{ vehicleId: variant.id }}
                      search={{ start, end }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-body text-[12px] transition-colors ${
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border text-foreground hover:border-foreground"
                      } ${free ? "" : "opacity-55"}`}
                    >
                      {swatch(variant.color) ? (
                        <span
                          className="h-3 w-3 rounded-full border border-border"
                          style={{ backgroundColor: swatch(variant.color) }}
                        />
                      ) : null}
                      {variant.color || variant.plate || "Voiture"}
                      {free ? null : (
                        <span className="text-[10px] uppercase tracking-[0.12em]">· louée</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-8">
            <VehicleContact vehicle={vehicle} />
          </div>

          <div className="mt-10">
            <p className="label-mono text-[10px]">Description</p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {vehicle.description || "Non renseigné"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-14 scroll-mt-24" id="disponibilite">
        <VehicleAvailability
          bookings={bookings}
          onRefresh={refreshAvailability}
          refreshing={refreshing}
          start={selection.start}
          end={selection.end}
          onSelect={setSelection}
        />
      </div>

      <div className="mt-8 grid gap-8 border border-border bg-secondary/40 p-6 md:p-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="label-mono text-[10px]">Réservation</p>
          <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold uppercase leading-[0.95] tracking-[0.01em] text-foreground">
            Payer et réserver
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Vos dates sont celles choisies dans le calendrier de disponibilité ci-dessus. Indiquez votre nom et payez :
            la voiture est réservée immédiatement.
          </p>
        </div>
        <BookingForm
          vehicle={vehicle}
          bookings={bookings}
          initialStart={selection.start}
          initialEnd={selection.end}
        />
      </div>

      <div className="mt-14">
        <p className="label-mono text-[10px]">Caractéristiques</p>
        <div className="mt-4">
          <SpecGrid vehicle={vehicle} />
        </div>
      </div>

      <div
        className="fixed inset-x-0 z-40 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:hidden"
        style={{
          // Dans l'app installée, la barre reste au-dessus des onglets flottants.
          bottom: native ? "calc(66px + max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px)))" : 0,
          paddingBottom: native ? "12px" : "calc(12px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-lg font-medium text-foreground">{price || "—"}</span>
          <VehicleContact vehicle={vehicle} compact />
        </div>
      </div>
    </div>
  );
}