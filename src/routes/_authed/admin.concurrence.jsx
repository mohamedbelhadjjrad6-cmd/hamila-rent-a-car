import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { listVehicles, listCompetitorPrices } from "@/lib/server-fns";
import { average, competitorPricesByVehicle, suggestedPrice } from "@/lib/competitor";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import CompetitorForm from "@/components/admin/CompetitorForm";
import CompetitorTable from "@/components/admin/CompetitorTable";
import CompetitorEntries from "@/components/admin/CompetitorEntries";

export const Route = createFileRoute("/_authed/admin/concurrence")({
  staleTime: 0,
  loader: async () => {
    const [vehicles, prices] = await Promise.all([
      listVehicles({ data: { limit: 300 } }),
      listCompetitorPrices(),
    ]);
    return { vehicles, prices };
  },
  component: AdminCompetitors,
});

function AdminCompetitors() {
  const { vehicles, prices } = Route.useLoaderData();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const grouped = competitorPricesByVehicle(prices);
  const comparisons = vehicles
    .map((vehicle) => {
      const values = grouped.get(vehicle.id) ?? [];
      return { vehicle, avg: average(values), target: suggestedPrice(values) };
    })
    .filter((item) => item.avg !== null);
  const marketAverage = average(comparisons.map((item) => item.avg));

  // Applique automatiquement la meilleure offre à la voiture concernée.
  const applyBestOffer = async (vehicleId, allPrices) => {
    const values = allPrices
      .filter((item) => item.vehicle_id === vehicleId && typeof item.price_per_day === "number")
      .map((item) => item.price_per_day);
    const target = suggestedPrice(values);
    if (target === null) return;
    await base44.entities.Vehicle.update(vehicleId, { price_per_day: target });
  };

  const add = async (data) => {
    setBusy(true);
    await base44.entities.CompetitorPrice.create({ ...data, observed_on: new Date().toISOString().slice(0, 10) });
    const fresh = await listCompetitorPrices();
    await applyBestOffer(data.vehicle_id, fresh);
    await router.invalidate();
    setBusy(false);
  };

  const remove = async (price) => {
    setBusyId(price.id);
    await base44.entities.CompetitorPrice.delete(price.id);
    const fresh = await listCompetitorPrices();
    await applyBestOffer(price.vehicle_id, fresh);
    await router.invalidate();
    setBusyId(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono text-[10px]">Veille tarifaire</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">Concurrence</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Relevez les prix des autres agences pour chaque voiture : le tarif de la voiture passe automatiquement 1 DT sous le concurrent le moins cher.
          </p>
        </div>
        <div className="border border-border/70 bg-card/40 px-5 py-3 text-right">
          <p className="label-mono text-[10px]">Moyenne du marché</p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {marketAverage === null ? "—" : formatDT(Math.round(marketAverage))}
          </p>
        </div>
      </div>

      <CompetitorForm vehicles={vehicles} onSubmit={add} busy={busy} />

      {comparisons.length > 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {comparisons.length} véhicule{comparisons.length > 1 ? "s" : ""} comparé
          {comparisons.length > 1 ? "s" : ""} ·{" "}
          {comparisons
            .slice(0, 3)
            .map((item) => `${vehicleTitle(item.vehicle)} ${formatDT(item.target)}`)
            .join(" · ")}
        </p>
      ) : null}

      <CompetitorTable vehicles={vehicles} prices={prices} />

      <p className="mt-10 label-mono text-[10px]">Relevés enregistrés</p>
      <CompetitorEntries prices={prices} vehicles={vehicles} onDelete={remove} busyId={busyId} />
    </div>
  );
}