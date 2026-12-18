import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatAmountByCurrency } from "@/lib/currency";
import IdCardLink from "@/components/admin/IdCardLink";

const STATUSES = ["en attente", "payée", "annulée"];

function formatDay(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export default function TransferList({ transfers }) {
  const router = useRouter();
  const [overrides, setOverrides] = useState({});

  // Statut optimiste : affiché tout de suite, annulé avec un message en cas d'échec.
  const setStatus = async (transfer, status) => {
    const previous = overrides[transfer.id] ?? transfer.status ?? "en attente";
    setOverrides((current) => ({ ...current, [transfer.id]: status }));
    try {
      await base44.entities.TransferReservation.update(transfer.id, { status });
      await router.invalidate();
      toast.success("Statut mis à jour");
    } catch (err) {
      setOverrides((current) => ({ ...current, [transfer.id]: previous }));
      toast.error(err?.message || "Mise à jour impossible");
    }
  };

  return (
    <div>
      <p className="label-mono text-[10px]">Transfert aéroport</p>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground">Demandes</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {transfers.length} demande{transfers.length > 1 ? "s" : ""} reçue{transfers.length > 1 ? "s" : ""}
      </p>

      {transfers.length === 0 ? (
        <div className="mt-6 border border-border bg-secondary/40 px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Les réservations de transfert payées en ligne apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-border border border-border">
          {transfers.map((transfer) => (
            <div key={transfer.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-medium text-foreground">
                  {transfer.zone_label || "Transfert"} · {transfer.direction}
                </p>
                {transfer.vehicle_label ? (
                  <p className="mt-1 text-[11px] text-muted-foreground">{transfer.vehicle_label}</p>
                ) : null}
                <p className="label-mono mt-1 text-[10px]">
                  {formatDay(transfer.transfer_date)} {transfer.transfer_time} ·{" "}
                  {transfer.passengers || 1} passager{(transfer.passengers || 1) > 1 ? "s" : ""} ·{" "}
                  {transfer.bags ?? 0} bagage{(transfer.bags ?? 0) > 1 ? "s" : ""}
                </p>
                {typeof transfer.amount_total === "number" ? (
                  <p className="mt-1 text-[11px] font-medium text-foreground">
                    {formatAmountByCurrency(transfer.amount_total, transfer.currency)}
                  </p>
                ) : null}
              </div>

              <div className="min-w-[150px]">
                <p className="text-sm font-medium text-foreground">{transfer.full_name}</p>
                <a
                  href={`tel:${String(transfer.phone || "").replace(/[^\d+]/g, "")}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {transfer.phone}
                </a>
                {transfer.email ? (
                  <a
                    href={`mailto:${transfer.email}`}
                    className="block truncate text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {transfer.email}
                  </a>
                ) : null}
                <IdCardLink
                  cin={transfer.cin}
                  fileUri={transfer.id_card_uri}
                  documentType={transfer.document_type}
                />
              </div>

              <div className="w-[150px]">
                <Select
                  value={overrides[transfer.id] ?? transfer.status ?? "en attente"}
                  onValueChange={(value) => setStatus(transfer, value)}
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