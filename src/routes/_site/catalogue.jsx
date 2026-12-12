import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { listVehicles, getUnavailableVehicleIds } from "@/lib/server-fns";
import { countDays, formatDay } from "@/lib/availability";
import CatalogueFilter, { ALL, SORT_NEW } from "@/components/site/CatalogueFilter";
import CatalogueGrid from "@/components/site/CatalogueGrid";
import CatalogueQuickFilters, { EMPTY_QUICK, matchesQuick } from "@/components/site/CatalogueQuickFilters";

export const Route = createFileRoute("/_site/catalogue")({
  staleTime: 0,
  validateSearch: (search) => ({
    start: typeof search.start === "string" && search.start ? search.start : undefined,
    end: typeof search.end === "string" && search.end ? search.end : undefined,
  }),
  loaderDeps: ({ search }) => ({ start: search.start, end: search.end }),
  loader: async ({ deps }) => {
    const vehicles = await listVehicles({ data: { limit: 200 } });
    const unavailable =
      deps.start && deps.end
        ? await getUnavailableVehicleIds({ data: { start: deps.start, end: deps.end } })
        : [];
    return { vehicles, unavailable };
  },
  head: () => ({
    meta: [
      { title: "Catalogue — HAMILA RENT A CAR" },
      { name: "description", content: "Tous nos véhicules de location en Tunisie : photos, description, équipements et tarif journalier en DT." },
    ],
  }),
  component: CataloguePage,
});

function CataloguePage() {
  const { vehicles, unavailable } = Route.useLoaderData();
  const { start, end } = Route.useSearch();
  const [brand, setBrand] = useState(ALL);
  const [model, setModel] = useState(ALL);
  const [budget, setBudget] = useState("");
  const [sort, setSort] = useState(SORT_NEW);
  const [quick, setQuick] = useState(EMPTY_QUICK);

  const budgetValue = Number(String(budget).replace(",", "."));
  const hasBudget = String(budget).trim() !== "" && Number.isFinite(budgetValue) && budgetValue > 0;
  const hasDates = Boolean(start && end);
  const days = hasDates ? countDays(start, end) : 0;

  const matchingQuick = vehicles.filter((vehicle) => matchesQuick(vehicle, quick));

  const filtered = matchingQuick.filter(
    (vehicle) =>
      (brand === ALL || vehicle.brand === brand) &&
      (model === ALL || vehicle.model === model) &&
      (!hasBudget || (typeof vehicle.price_per_day === "number" && vehicle.price_per_day <= budgetValue)) &&
      (!hasDates || !unavailable.includes(vehicle.id))
  );

  const sorted =
    sort === SORT_NEW
      ? filtered
      : [...filtered].sort((a, b) => {
          const priceA = typeof a.price_per_day === "number" ? a.price_per_day : Number.POSITIVE_INFINITY;
          const priceB = typeof b.price_per_day === "number" ? b.price_per_day : Number.POSITIVE_INFINITY;
          return sort === "price-asc" ? priceA - priceB : priceB - priceA;
        });

  // Une seule carte par modèle : les couleurs (bleue, noire…) se choisissent sur la fiche.
  const grouped = [];
  const groups = new Map();
  for (const vehicle of sorted) {
    const key = `${(vehicle.brand ?? "").toLowerCase()}|${(vehicle.model ?? "").toLowerCase()}`;
    const entry = groups.get(key);
    if (!entry) {
      const created = { vehicle, count: 1 };
      groups.set(key, created);
      grouped.push(created);
      continue;
    }
    entry.count += 1;
    if (entry.vehicle.available === false && vehicle.available !== false) {
      entry.vehicle = vehicle;
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
      <p className="label-mono">Catalogue</p>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
        Nos voitures
      </h1>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Toute notre flotte disponible à la location : photos, description et tarif journalier en dinars.
      </p>

      {hasDates ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-card px-5 py-4">
          <p className="font-body text-sm text-foreground">
            <span className="font-medium">Du {formatDay(start)} au {formatDay(end)}</span>
            <span className="text-muted-foreground"> · {days} jour{days > 1 ? "s" : ""} · voitures libres sur cette période</span>
          </p>
          <Link
            to="/catalogue"
            className="font-body text-[11px] uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Effacer les dates
          </Link>
        </div>
      ) : null}

      <CatalogueQuickFilters quick={quick} onChange={setQuick} />

      <CatalogueFilter
        vehicles={matchingQuick}
        brand={brand}
        model={model}
        budget={budget}
        sort={sort}
        onBrandChange={(value) => {
          setBrand(value);
          setModel(ALL);
        }}
        onModelChange={setModel}
        onBudgetChange={setBudget}
        onSortChange={setSort}
      />

      {hasBudget ? (
        <p className="mt-5 text-sm text-muted-foreground">
          {grouped.length} véhicule{grouped.length > 1 ? "s" : ""} dans votre budget de {budgetValue} DT par jour.
        </p>
      ) : null}

      <CatalogueGrid
        vehicles={grouped.map((entry) => entry.vehicle)}
        variantCounts={Object.fromEntries(grouped.map((entry) => [entry.vehicle.id, entry.count]))}
        days={days}
        start={start}
        end={end}
        isFiltered={
          brand !== ALL || model !== ALL || hasBudget || hasDates || Object.values(quick).some(Boolean)
        }
      />
    </div>
  );
}