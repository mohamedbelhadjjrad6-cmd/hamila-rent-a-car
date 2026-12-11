import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getVehicle, getVehicleBookings } from "@/lib/server-fns";
import VehicleGallery from "@/components/site/VehicleGallery";
import SpecGrid from "@/components/site/SpecGrid";
import VehicleContact from "@/components/site/VehicleContact";
import BookingForm from "@/components/site/BookingForm";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";

export const Route = createFileRoute("/_site/vehicule/$vehicleId")({
  validateSearch: (search) => ({
    start: typeof search.start === "string" && search.start ? search.start : undefined,
    end: typeof search.end === "string" && search.end ? search.end : undefined,
  }),
  loader: async ({ params }) => {
    const [vehicle, bookings] = await Promise.all([
      getVehicle({ data: { id: params.vehicleId } }),
      getVehicleBookings({ data: { id: params.vehicleId } }),
    ]);
    if (!vehicle) throw notFound();
    return { vehicle, bookings };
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
  const { vehicle, bookings } = Route.useLoaderData();
  const { start, end } = Route.useSearch();
  const title = vehicleTitle(vehicle);
  const price = formatDT(vehicle.price_per_day);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-8 pb-28 md:px-10 md:py-12 md:pb-16 lg:px-16">
      <Link
        to="/catalogue"
        className="text-[14px] font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        ← Retour au catalogue
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
          {title}
        </h1>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
            vehicle.available ? "bg-[#DCEEE4] text-[#2F7D5B]" : "bg-[#F3E4C4] text-[#8A5A12]"
          }`}
        >
          {vehicle.available ? "Disponible" : "Loué"}
        </span>
      </div>

      <p className="mt-3 text-[17px] text-muted-foreground">
        {price ? (
          <>
            <span className="tnum text-[24px] font-semibold text-primary">{price}</span>
            <span className="ml-1.5">/ jour</span>
          </>
        ) : (
          "Prix non renseigné"
        )}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <VehicleGallery photos={vehicle.photos ?? []} videos={vehicle.videos ?? []} title={title} />

          <div className="mt-8 max-w-[44rem]">
            <h3 className="text-[20px] font-semibold text-primary">Description</h3>
            <p className="mt-2 whitespace-pre-line text-[17px] leading-relaxed text-muted-foreground">
              {vehicle.description || "Non renseigné"}
            </p>
          </div>

          <div className="mt-10">
            <h3 className="text-[20px] font-semibold text-primary">Caractéristiques</h3>
            <div className="mt-4">
              <SpecGrid vehicle={vehicle} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-[20px] border border-border bg-card p-6 shadow-[0_16px_40px_-16px_rgba(20,40,63,0.22)] lg:sticky lg:top-24 md:p-7">
            <p className="text-[13px] font-medium text-muted-foreground">Réservation</p>
            <h2 className="mt-1 text-[20px] font-semibold text-primary">Payer et réserver</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
              Choisissez vos dates, indiquez votre nom et payez : la voiture est réservée immédiatement.
            </p>
            <BookingForm vehicle={vehicle} bookings={bookings} initialStart={start} initialEnd={end} />
            <div className="mt-6 border-t border-border pt-5">
              <VehicleContact vehicle={vehicle} />
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="tnum text-[18px] font-semibold text-primary">{price || "—"}</span>
          <VehicleContact vehicle={vehicle} compact />
        </div>
      </div>
    </div>
  );
}