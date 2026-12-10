import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { listVehicles } from "@/lib/server-fns";
import CatalogueFilter, { ALL } from "@/components/site/CatalogueFilter";
import CatalogueGrid from "@/components/site/CatalogueGrid";

export const Route = createFileRoute("/_site/catalogue")({
  staleTime: 0,
  loader: () => listVehicles({ data: { limit: 200 } }),
  head: () => ({
    meta: [
      { title: "Catalogue — HAMILA RENT A CAR" },
      { name: "description", content: "Tous nos véhicules de location en Tunisie : photos, description, équipements et tarif journalier en DT." },
    ],
  }),
  component: CataloguePage,
});

function CataloguePage() {
  const vehicles = Route.useLoaderData();
  const [brand, setBrand] = useState(ALL);
  const [model, setModel] = useState(ALL);
  const [budget, setBudget] = useState("");

  const budgetValue = Number(String(budget).replace(",", "."));
  const hasBudget = String(budget).trim() !== "" && Number.isFinite(budgetValue) && budgetValue > 0;

  const filtered = vehicles.filter(
    (vehicle) =>
      (brand === ALL || vehicle.brand === brand) &&
      (model === ALL || vehicle.model === model) &&
      (!hasBudget || (typeof vehicle.price_per_day === "number" && vehicle.price_per_day <= budgetValue))
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
      <p className="label-mono">Catalogue</p>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
        Nos voitures
      </h1>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Toute notre flotte disponible à la location : photos, description et tarif journalier en dinars.
      </p>

      <CatalogueFilter
        vehicles={vehicles}
        brand={brand}
        model={model}
        budget={budget}
        onBrandChange={(value) => {
          setBrand(value);
          setModel(ALL);
        }}
        onModelChange={setModel}
        onBudgetChange={setBudget}
      />

      {hasBudget ? (
        <p className="mt-5 text-sm text-muted-foreground">
          {filtered.length} véhicule{filtered.length > 1 ? "s" : ""} dans votre budget de {budgetValue} DT par jour.
        </p>
      ) : null}

      <CatalogueGrid vehicles={filtered} isFiltered={brand !== ALL || model !== ALL || hasBudget} />
    </div>
  );
}