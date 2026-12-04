import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import TrustBar from "@/components/site/TrustBar";
import FleetPreview from "@/components/site/FleetPreview";
import ProcessSection from "@/components/site/ProcessSection";
import ContactBand from "@/components/site/ContactBand";
import { listVehicles } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  staleTime: 0,
  loader: () => listVehicles({ data: { limit: 200 } }),
  head: () => ({
    meta: [
      { title: "HAMILA RENT A CAR — Location de voitures en Tunisie" },
      {
        name: "description",
        content:
          "Trouvez votre voiture idéale en Tunisie. Découvrez notre sélection de véhicules pour tous vos déplacements, avec réservation directe par WhatsApp.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const vehicles = Route.useLoaderData();

  return (
    <>
      <Hero />
      <TrustBar />
      <FleetPreview vehicles={vehicles} />
      <ProcessSection />
      <ContactBand />
    </>
  );
}