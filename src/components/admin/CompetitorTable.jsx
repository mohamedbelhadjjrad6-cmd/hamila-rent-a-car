import { Link } from "@tanstack/react-router";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { average, competitorPricesByVehicle, suggestedPrice } from "@/lib/competitor";

export default function CompetitorTable({ vehicles, prices }) {
  const grouped = competitorPricesByVehicle(prices);

  return (
    <div className="mt-8 overflow-x-auto border border-border/70">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border/70 bg-secondary/40">
          <tr className="label-mono text-[10px]">
            <th className="px-4 py-3 font-normal">Véhicule</th>
            <th className="px-4 py-3 font-normal">Notre prix</th>
            <th className="px-4 py-3 font-normal">Relevés</th>
            <th className="px-4 py-3 font-normal">Moyenne concurrence</th>
            <th className="px-4 py-3 font-normal">Meilleure offre</th>
            <th className="px-4 py-3 font-normal">Position</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {vehicles.map((vehicle) => {
            const values = grouped.get(vehicle.id) ?? [];
            const avg = average(values);
            const target = suggestedPrice(values);
            const ours = typeof vehicle.price_per_day === "number" ? vehicle.price_per_day : null;
            const isBest = ours !== null && avg !== null && ours < avg;

            return (
              <tr key={vehicle.id}>
                <td className="px-4 py-3">
                  <Link
                    to="/admin/vehicules/$vehicleId"
                    params={{ vehicleId: vehicle.id }}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {vehicleTitle(vehicle)}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDT(ours) ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{values.length || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{avg === null ? "—" : formatDT(Math.round(avg))}</td>
                <td className="px-4 py-3 font-medium text-foreground">{target === null ? "—" : formatDT(target)}</td>
                <td className="px-4 py-3">
                  {avg === null || ours === null ? (
                    <span className="label-mono text-[10px]">À compléter</span>
                  ) : isBest ? (
                    <span className="label-mono text-[10px] text-emerald-700">Moins cher</span>
                  ) : (
                    <span className="label-mono text-[10px] text-destructive">Plus cher</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}