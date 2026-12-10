import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import TransferZones from "@/components/admin/TransferZones";
import TransferList from "@/components/admin/TransferList";

export const Route = createFileRoute("/_authed/admin/transferts")({
  staleTime: 0,
  loader: async () => {
    const [zonePage, transferPage] = await Promise.all([
      base44.entities.TransferZone.list({ sort: "price", limit: 200 }),
      base44.entities.TransferReservation.filter({}, { sort: "-created_date", limit: 100 }),
    ]);
    return {
      zones: zonePage?.items ?? zonePage ?? [],
      transfers: transferPage?.items ?? transferPage ?? [],
    };
  },
  component: AdminTransfers,
});

function AdminTransfers() {
  const { zones, transfers } = Route.useLoaderData();

  return (
    <div className="space-y-14">
      <TransferZones zones={zones} />
      <TransferList transfers={transfers} />
    </div>
  );
}