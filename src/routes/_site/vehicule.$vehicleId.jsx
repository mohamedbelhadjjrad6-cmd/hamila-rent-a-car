import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getSiteSettings, getVehicle, getVehicleBookings, listTransferZones } from "@/lib/server-fns";
import VehicleGallery from "@/components/site/VehicleGallery";
import SpecGrid from "@/components/site/SpecGrid";
import VehicleContact from "@/components/site/VehicleContact";
import BookingForm from "@/components/site/BookingForm";
import TransferForm from "@/components/site/TransferForm";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/vehicule/$vehicleId")({
  validateSearch: (search) => ({
    start: typeof search.start === "string" && search.start ? search.start : undefined,
    end: typeof search.end === "string" && search.end ? search.end : undefined,
  }),
  loader: async ({ params }) => {
    const [vehicle, zones, bookings] = await Promise.all([
      getVehicle({ data: { id: params.vehicleId } }),
      listTransferZones(),
      getVehicleBookings({ data: { id: params.vehicleId } }),
    ]);
    if (!vehicle) throw notFound();
    return { vehicle, zones, bookings };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${vehicleTitle(loaderData?.vehicle)} — HAMILA RENT A CAR` },
      { name: "description", content: `Location de ${vehicleTitle(loaderData?.vehicle)} en Tunisie — tarif journalier et disponibilité.` },
    ],
  }),
  component: VehiclePage,
});

function VehiclePage() {
  const { vehicle, zones, bookings } = Route.useLoaderData();
  const { start, end } = Route.useSearch();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const title = vehicleTitle(vehicle);
  const price = formatDT(vehicle.price_per_day);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-10 pb-28 md:px-10 md:py-14 md:pb-14">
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

      <div className="mt-14 grid gap-8 border border-border bg-secondary/40 p-6 md:p-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="label-mono text-[10px]">Réservation</p>
          <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold uppercase leading-[0.95] tracking-[0.01em] text-foreground">
            Payer et réserver
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Toutes les informations sont déjà là : choisissez vos dates, indiquez votre nom et payez. La voiture est
            réservée immédiatement.
          </p>
          <p className="mt-5 max-w-sm text-xs leading-relaxed text-muted-foreground">
            {vehicle.available
              ? "Cette même voiture peut aussi venir vous chercher à l'aéroport, avec chauffeur."
              : "Cette voiture est actuellement louée : le transfert aéroport sera possible dès son retour."}
          </p>
        </div>
        <BookingForm vehicle={vehicle} bookings={bookings} initialStart={start} initialEnd={end} />
      </div>

      {vehicle.available ? (
        <div id="transfert" className="mt-8 border border-border bg-card/40 p-6 md:p-10">
          <p className="label-mono text-[10px]">Avec cette voiture</p>
          <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold uppercase leading-[0.95] tracking-[0.01em] text-foreground">
            Transfert aéroport avec chauffeur
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Même voiture, mêmes informations : choisissez votre destination, la date et l'heure, puis payez en ligne.
          </p>
          <div className="mt-6">
            {zones.length > 0 ? (
              <TransferForm zones={zones} vehicle={vehicle} bookings={bookings} />
            ) : (
              <div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Les tarifs de transfert arrivent bientôt. Contactez-nous sur WhatsApp pour organiser votre transfert dès
                  maintenant.
                </p>
                {isAdmin ? (
                  <Link
                    to="/admin/transferts"
                    className="mt-4 inline-flex h-11 items-center bg-foreground px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-background"
                  >
                    Ajouter mes tarifs
                  </Link>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-14">
        <p className="label-mono text-[10px]">Caractéristiques</p>
        <div className="mt-4">
          <SpecGrid vehicle={vehicle} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-lg font-medium text-foreground">{price || "—"}</span>
          <VehicleContact vehicle={vehicle} compact />
        </div>
      </div>
    </div>
  );
}