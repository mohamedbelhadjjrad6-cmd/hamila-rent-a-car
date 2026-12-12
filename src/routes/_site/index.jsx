import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import SearchBar from "@/components/site/SearchBar";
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
      <section className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        <p className="label-mono text-[10px]">Disponibilité</p>
        <h2 className="mt-4 max-w-2xl font-display text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold uppercase leading-[0.95] tracking-[0.01em] text-foreground">
          Quand voulez-vous rouler ?
        </h2>
        <div className="mt-7 md:mt-9">
          <SearchBar />
        </div>
      </section>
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