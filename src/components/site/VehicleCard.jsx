import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatDT, specsLine, vehicleTitle } from "@/lib/vehicle-format";

export default function VehicleCard({ vehicle, days = 0, start, end, variantsCount = 1 }) {
  const title = vehicleTitle(vehicle);
  const photo = vehicle.photos?.[0];
  const price = formatDT(vehicle.price_per_day);
  const total =
    days > 0 && typeof vehicle.price_per_day === "number"
      ? formatDT(vehicle.price_per_day * days)
      : null;

  return (
    <Link
      to="/vehicule/$vehicleId"
      params={{ vehicleId: vehicle.id }}
      search={{ start, end }}
      className="group flex flex-col"
    >
      <div className="relative overflow-hidden rounded-md bg-secondary">
        {photo ? (
          <Image
            src={photo}
            alt={title}
            className={`aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
              vehicle.available ? "" : "opacity-60"
            }`}
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center">
            <span className="label-mono text-[10px]">Photo à venir</span>
          </div>
        )}
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-background/95 px-3 py-1 font-body text-[10px] uppercase tracking-[0.14em] text-foreground">
          <span
            className={`h-2 w-2 rounded-full ${vehicle.available ? "bg-brand" : "bg-muted-foreground"}`}
          />
          {vehicle.available ? "Disponible" : "Loué"}
        </span>
        {variantsCount > 1 ? (
          <span className="absolute right-4 top-4 inline-flex items-center rounded-full bg-foreground/90 px-3 py-1 font-body text-[10px] uppercase tracking-[0.14em] text-background">
            {variantsCount} couleurs
          </span>
        ) : vehicle.color ? (
          <span className="absolute right-4 top-4 inline-flex items-center rounded-full bg-foreground/90 px-3 py-1 font-body text-[10px] uppercase tracking-[0.14em] text-background">
            {vehicle.color}
          </span>
        ) : null}
      </div>

      <h3 className="mt-5 font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-semibold uppercase leading-none tracking-[0.01em] text-foreground">
        {title}
      </h3>
      <p className="mt-2 font-body text-sm text-muted-foreground">{specsLine(vehicle) || "Non renseigné"}</p>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
        <span className="font-display text-[2rem] font-bold leading-none text-foreground">
          {price || "Sur demande"}
          {price && <span className="ml-2 font-body text-[10px] uppercase tracking-[0.14em] text-muted-foreground">/ jour</span>}
          {total && (
            <span className="mt-1 block font-body text-[11px] text-muted-foreground">
              soit {total} pour {days} jour{days > 1 ? "s" : ""}
            </span>
          )}
        </span>
        <span className="font-body text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-foreground">
          Détails →
        </span>
      </div>
    </Link>
  );
}