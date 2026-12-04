import VehicleCard from "@/components/site/VehicleCard";

export default function CatalogueGrid({ vehicles }) {
  if (!vehicles?.length) {
    return (
      <div className="mt-10 border border-border/70 bg-card/40 px-6 py-16 text-center">
        <p className="label-mono text-[10px]">Aucun résultat</p>
        <p className="mx-auto mt-5 max-w-md font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
          Aucun véhicule ne correspond à ces critères.
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Modifiez les filtres, ou contactez-nous sur WhatsApp : d'autres modèles peuvent être disponibles sur demande.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <p className="label-mono text-[10px]">
        {vehicles.length} véhicule{vehicles.length > 1 ? "s" : ""}
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </div>
  );
}