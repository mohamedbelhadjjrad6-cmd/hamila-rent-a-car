import { createFileRoute } from "@tanstack/react-router";
import { listVehicles, getVehicleFacets } from "@/lib/server-fns";
import CatalogueGrid from "@/components/site/CatalogueGrid";
import FilterBar from "@/components/site/FilterBar";

export const Route = createFileRoute("/_site/catalogue")({
  staleTime: 0,
  validateSearch: (search) => ({
    brand: typeof search.brand === "string" && search.brand ? search.brand : undefined,
    model: typeof search.model === "string" && search.model ? search.model : undefined,
    fuel: typeof search.fuel === "string" && search.fuel ? search.fuel : undefined,
    transmission: typeof search.transmission === "string" && search.transmission ? search.transmission : undefined,
    yearMin: search.yearMin ? Number(search.yearMin) || undefined : undefined,
    priceMax: search.priceMax ? Number(search.priceMax) || undefined : undefined,
  }),
  loaderDeps: ({ search }) => ({ ...search }),
  loader: async ({ deps }) => {
    const [vehicles, facets] = await Promise.all([
      listVehicles({ data: { ...deps, limit: 120 } }),
      getVehicleFacets(),
    ]);
    return { vehicles, facets };
  },
  head: () => ({
    meta: [
      { title: "Catalogue — HAMILA RENT A CAR" },
      { name: "description", content: "Tous nos véhicules de location en Tunisie : marque, modèle, carburant, transmission, tarif journalier en DT." },
    ],
  }),
  component: CataloguePage,
});

function CataloguePage() {
  const { vehicles, facets } = Route.useLoaderData();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
      <p className="label-mono">Catalogue</p>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
        Nos voitures
      </h1>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Filtrez par marque, modèle, prix, année, carburant ou transmission pour trouver le véhicule adapté à votre séjour.
      </p>

      <div className="mt-10">
        <FilterBar facets={facets} />
      </div>

      <CatalogueGrid vehicles={vehicles} />
    </div>
  );
}