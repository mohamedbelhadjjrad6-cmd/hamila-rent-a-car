import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatDT, specsLine, vehicleTitle } from "@/lib/vehicle-format";

export default function VehicleCard({ vehicle }) {
  const title = vehicleTitle(vehicle);
  const photo = vehicle.photos?.[0];
  const price = formatDT(vehicle.price_per_day);

  return (
    <Link
      to="/vehicule/$vehicleId"
      params={{ vehicleId: vehicle.id }}
      className="group flex flex-col border border-border/70 bg-card/40 transition-colors hover:border-foreground/40"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {photo ? (
          <Image
            src={photo}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="label-mono text-[10px]">Photo à venir</span>
          </div>
        )}
        <span
          className={
            vehicle.available
              ? "absolute left-4 top-4 border border-foreground/30 bg-background/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground"
              : "absolute left-4 top-4 border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
          }
        >
          {vehicle.available ? "Disponible" : "Loué"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-foreground">{title}</h3>
        <p className="label-mono mt-2 text-[10px]">{specsLine(vehicle) || "Non renseigné"}</p>
        {vehicle.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {vehicle.description}
          </p>
        ) : null}
        <div className="mt-auto flex items-end justify-between border-t border-border/70 pt-4">
          <span className="font-display text-xl font-medium tracking-[-0.02em] text-foreground">
            {price || "Non renseigné"}
            {price && <span className="label-mono ml-2 text-[10px]">/ jour</span>}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition-colors group-hover:text-foreground">
            Détails
          </span>
        </div>
      </div>
    </Link>
  );
}