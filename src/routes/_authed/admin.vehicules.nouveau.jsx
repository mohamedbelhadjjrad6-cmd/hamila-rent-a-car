import { createFileRoute, Link } from "@tanstack/react-router";
import VehicleForm from "@/components/admin/VehicleForm";

export const Route = createFileRoute("/_authed/admin/vehicules/nouveau")({
  component: NewVehiclePage,
});

function NewVehiclePage() {
  return (
    <div>
      <Link to="/admin" className="label-mono text-[10px] transition-colors hover:text-foreground">
        ← Retour au catalogue
      </Link>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">Ajouter un véhicule</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Renseignez les informations disponibles. Les champs laissés vides s'afficheront « Non renseigné » sur le site.
      </p>
      <div className="mt-8">
        <VehicleForm vehicle={null} />
      </div>
    </div>
  );
}