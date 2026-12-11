import { formatDT, vehicleTitle } from "@/lib/vehicle-format";

export default function CompetitorEntries({ prices, vehicles, onDelete, busyId }) {
  if (!prices.length) {
    return (
      <p className="mt-6 border border-border/70 bg-card/40 px-5 py-8 text-center text-sm text-muted-foreground">
        Aucun relevé pour le moment. Ajoutez les prix pratiqués par les autres agences pour comparer.
      </p>
    );
  }

  const label = (price) =>
    price.vehicle_label ||
    vehicleTitle(vehicles.find((vehicle) => vehicle.id === price.vehicle_id)) ||
    "Véhicule";

  return (
    <div className="mt-6 divide-y divide-border/70 border border-border/70">
      {prices.map((price) => (
        <div key={price.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{price.agency}</p>
            <p className="text-xs text-muted-foreground">{label(price)}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] text-foreground">{formatDT(price.price_per_day) ?? "—"}</span>
            <button
              type="button"
              onClick={() => onDelete(price)}
              disabled={busyId === price.id}
              className="label-mono text-[10px] text-muted-foreground transition-colors hover:text-destructive"
            >
              {busyId === price.id ? "…" : "Supprimer"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}