import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import VehicleForm from "@/components/admin/VehicleForm";
import { getVehicle } from "@/lib/server-fns";
import { vehicleTitle } from "@/lib/vehicle-format";

export const Route = createFileRoute("/_authed/admin/vehicules/$vehicleId")({
  loader: async ({ params }) => {
    const vehicle = await getVehicle({ data: { id: params.vehicleId } });
    if (!vehicle) throw notFound();
    return vehicle;
  },
  component: EditVehiclePage,
});

function EditVehiclePage() {
  const vehicle = Route.useLoaderData();

  return (
    <div>
      <Link to="/admin" className="label-mono text-[10px] transition-colors hover:text-foreground">
        ← Retour au catalogue
      </Link>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">{vehicleTitle(vehicle)}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Modifiez les informations, les photos ou le tarif journalier.</p>
      <div className="mt-8">
        <VehicleForm vehicle={vehicle} />
      </div>
    </div>
  );
}