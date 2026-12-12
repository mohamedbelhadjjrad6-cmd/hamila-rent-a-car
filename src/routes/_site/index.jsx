import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import TrustBar from "@/components/site/TrustBar";
import FleetPreview from "@/components/site/FleetPreview";
import AgencyBlock from "@/components/site/AgencyBlock";
import ProcessSection from "@/components/site/ProcessSection";
import TestimonialsSection from "@/components/site/TestimonialsSection";
import FaqSection from "@/components/site/FaqSection";
import ContactBand from "@/components/site/ContactBand";
import { listReviews, listVehicles } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  staleTime: 0,
  loader: async () => {
    const [vehicles, reviews] = await Promise.all([
      listVehicles({ data: { limit: 200 } }),
      listReviews(),
    ]);
    return { vehicles, reviews };
  },
  head: () => ({
    meta: [
      { title: "HAMILA RENT A CAR — Location de voitures en Tunisie" },
      {
        name: "description",
        content:
          "Louez votre voiture idéale en Tunisie. Découvrez notre sélection de véhicules pour tous vos déplacements, avec réservation en ligne.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { vehicles, reviews } = Route.useLoaderData();

  return (
    <>
      <Hero />
      <TrustBar />
      <FleetPreview vehicles={vehicles} />
      <AgencyBlock />
      <ProcessSection />
      <TestimonialsSection reviews={reviews} />
      <FaqSection />
      <ContactBand />
    </>
  );
}