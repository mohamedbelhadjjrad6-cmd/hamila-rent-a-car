import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import SearchBar from "@/components/site/SearchBar";
import TrustBar from "@/components/site/TrustBar";
import FleetPreview from "@/components/site/FleetPreview";
import AgencyBlock from "@/components/site/AgencyBlock";
import ProcessSection from "@/components/site/ProcessSection";
import FaqSection from "@/components/site/FaqSection";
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
          "Louez votre voiture idéale en Tunisie. Découvrez notre sélection de véhicules pour tous vos déplacements, avec réservation en ligne.",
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
      <div className="relative z-10 mx-auto -mt-8 w-full max-w-[1440px] px-5 md:-mt-14 md:px-10 lg:px-16">
        <SearchBar />
      </div>
      <FleetPreview vehicles={vehicles} />
      <TrustBar />
      <ProcessSection />
      <AgencyBlock />
      <FaqSection />
      <ContactBand />
    </>
  );
}