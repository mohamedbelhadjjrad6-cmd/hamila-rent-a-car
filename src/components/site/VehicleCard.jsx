import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatDT, specsLine, vehicleTitle } from "@/lib/vehicle-format";

export default function VehicleCard({ vehicle, days = 0, start, end }) {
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
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-input"
    >
      <div className="relative bg-muted">
        {photo ? (
          <Image
            src={photo}
            alt={title}
            className={`aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
              vehicle.available ? "" : "opacity-70"
            }`}
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center">
            <span className="text-[14px] text-muted-foreground">{vehicle.brand || "Photo à venir"}</span>
          </div>
        )}
        <span
          className={`absolute left-4 top-4 inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
            vehicle.available ? "bg-[#DCEEE4] text-[#2F7D5B]" : "bg-[#F3E4C4] text-[#8A5A12]"
          }`}
        >
          {vehicle.available ? "Disponible" : "Loué"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[18px] font-semibold leading-snug text-primary">{title}</h3>
        <p className="mt-1 text-[14px] text-muted-foreground">{specsLine(vehicle) || "Non renseigné"}</p>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-4">
          <span>
            <span className="tnum text-[24px] font-semibold leading-none text-primary">
              {price || "Sur demande"}
            </span>
            {price && <span className="ml-1.5 text-[14px] text-muted-foreground">/ jour</span>}
            {total && (
              <span className="mt-1.5 block text-[14px] text-muted-foreground">
                soit {total} pour {days} jour{days > 1 ? "s" : ""}
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary transition-colors group-hover:text-brand">
            Détails
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}