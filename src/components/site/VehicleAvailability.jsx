import { RefreshCw } from "lucide-react";
import AvailabilityCalendar from "@/components/site/AvailabilityCalendar";

export default function VehicleAvailability({
  bookings = [],
  onRefresh,
  refreshing = false,
  start = "",
  end = "",
  onSelect,
}) {
  return (
    <section className="border border-border bg-card/40 p-5 md:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-mono text-[10px]">Disponibilité</p>
          <h2 className="mt-2 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Périodes de location
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Les jours en rouge sont déjà loués.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-foreground/30 px-4 font-body text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Vérification…" : "Voir la disponibilité en temps réel"}
        </button>
      </div>

      <div className="mt-5 max-w-sm">
        <AvailabilityCalendar bookings={bookings} start={start} end={end} onSelect={onSelect} />
      </div>
    </section>
  );
}