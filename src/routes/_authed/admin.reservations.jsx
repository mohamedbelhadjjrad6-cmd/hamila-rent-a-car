import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import IdCardLink from "@/components/admin/IdCardLink";

export const Route = createFileRoute("/_authed/admin/reservations")({
  staleTime: 0,
  loader: async () => {
    const page = await base44.entities.Reservation.filter({}, { sort: "-created_date", limit: 100 });
    return page?.items ?? page ?? [];
  },
  component: AdminReservations,
});

const STATUSES = ["en attente", "payée", "annulée"];

function formatDay(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function optionsLabel(reservation) {
  const options = [];
  if (reservation.airport_pickup) options.push("Transfert aéroport");
  if (reservation.with_driver) options.push("Avec chauffeur");
  if (reservation.baby_seat) options.push("Siège bébé");
  return options.join(" · ");
}

function AdminReservations() {
  const reservations = Route.useLoaderData();
  const router = useRouter();
  const [overrides, setOverrides] = useState({});

  // Statut optimiste : le menu affiche le nouveau statut tout de suite et
  // revient à l'ancien avec un message si l'enregistrement échoue.
  const setStatus = async (reservation, status) => {
    const previous = overrides[reservation.id] ?? reservation.status ?? "en attente";
    setOverrides((current) => ({ ...current, [reservation.id]: status }));
    try {
      await base44.entities.Reservation.update(reservation.id, { status });
      if (reservation.vehicle_id && status === "payée") {
        await base44.entities.Vehicle.update(reservation.vehicle_id, { available: false });
      }
      if (reservation.vehicle_id && status === "annulée") {
        await base44.entities.Vehicle.update(reservation.vehicle_id, { available: true });
      }
      await router.invalidate();
      toast.success(
        status === "payée" ? "Payée : la voiture passe en « Loué »" : "Statut mis à jour"
      );
    } catch (err) {
      setOverrides((current) => ({ ...current, [reservation.id]: previous }));
      toast.error(err?.message || "Mise à jour impossible");
    }
  };

  return (
    <div>
      <h1 className="text-[24px] font-semibold text-primary">Réservations</h1>
      <p className="mt-1 text-[14px] text-muted-foreground">
        {reservations.length} demande{reservations.length > 1 ? "s" : ""} reçue{reservations.length > 1 ? "s" : ""}
      </p>

      {reservations.length === 0 ? (
        <div className="mt-6 rounded-xl border border-border bg-card px-6 py-14 text-center">
          <p className="text-[18px] font-semibold text-primary">Aucune demande pour le moment</p>
          <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
            Les demandes envoyées depuis les fiches véhicules apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {reservations.map((reservation) => (
            <div key={reservation.id} className="flex flex-wrap items-center gap-4 p-4 transition-colors hover:bg-muted/50">
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-medium text-foreground">
                  {reservation.vehicle_label || "Véhicule"}
                </p>
                <p className="label-mono mt-1 text-[10px]">
                  {formatDay(reservation.start_date)} → {formatDay(reservation.end_date)}
                </p>
                {optionsLabel(reservation) ? (
                  <p className="mt-1 text-[14px] font-medium text-foreground md:text-[11px]">{optionsLabel(reservation)}</p>
                ) : null}
                {reservation.message ? (
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">{reservation.message}</p>
                ) : null}
              </div>

              <div className="min-w-[150px]">
                <p className="text-sm font-medium text-foreground">{reservation.full_name}</p>
                <a
                  href={`tel:${String(reservation.phone || "").replace(/[^\d+]/g, "")}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {reservation.phone}
                </a>
                {reservation.email ? (
                  <a
                    href={`mailto:${reservation.email}`}
                    className="block truncate text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {reservation.email}
                  </a>
                ) : null}
                <IdCardLink
                  cin={reservation.cin}
                  fileUri={reservation.id_card_uri}
                  documentType={reservation.document_type}
                />
              </div>

              <div className="w-[150px]">
                <Select
                  value={overrides[reservation.id] ?? reservation.status ?? "en attente"}
                  onValueChange={(value) => setStatus(reservation, value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}