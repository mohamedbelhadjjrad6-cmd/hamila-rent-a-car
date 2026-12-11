import VehicleCard from "@/components/site/VehicleCard";

export default function CatalogueGrid({ vehicles, days = 0, start, end, isFiltered = false }) {
  if (!vehicles?.length) {
    return (
      <div className="mt-8 rounded-2xl bg-muted px-6 py-16 text-center md:px-12">
        <p className="font-display text-[28px] font-medium leading-snug tracking-[-0.02em] text-primary">
          {isFiltered ? "Aucune voiture ne correspond à votre recherche." : "Aucune voiture publiée pour le moment."}
        </p>
        <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-muted-foreground">
          {isFiltered
            ? "Changez la marque ou le modèle, ou réinitialisez les filtres."
            : "Contactez-nous sur WhatsApp : d'autres modèles peuvent être disponibles sur demande."}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} days={days} start={start} end={end} />
      ))}
    </div>
  );
}