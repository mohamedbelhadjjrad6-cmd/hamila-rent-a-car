import { getRouteApi } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const routeApi = getRouteApi("/_site/catalogue");

const FUELS = ["Essence", "Diesel", "Hybride", "Électrique", "GPL"];
const TRANSMISSIONS = ["Automatique", "Manuelle"];

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="label-mono text-[10px]">{label}</span>
      {children}
    </label>
  );
}

export default function FilterBar({ facets }) {
  const navigate = routeApi.useNavigate();
  const search = routeApi.useSearch();

  const update = (key, value) => {
    navigate({
      search: (prev) => ({ ...prev, [key]: value === "" || value === "all" ? undefined : value }),
      replace: true,
    });
  };

  const active = Object.values(search).filter((value) => value !== undefined && value !== "").length;

  return (
    <div className="border border-border/70 bg-card/40 p-5 md:p-6">
      <div className="flex items-center justify-between">
        <p className="label-mono text-[10px]">Filtres</p>
        {active > 0 && (
          <button
            type="button"
            onClick={() => navigate({ search: {}, replace: true })}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3 w-3" /> Réinitialiser
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Field label="Marque">
          <Select value={search.brand ?? "all"} onValueChange={(value) => update("brand", value)}>
            <SelectTrigger><SelectValue placeholder="Toutes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {facets.brands.map((brand) => (
                <SelectItem key={brand} value={brand}>{brand}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Modèle">
          <Select value={search.model ?? "all"} onValueChange={(value) => update("model", value)}>
            <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              {facets.models.map((model) => (
                <SelectItem key={model} value={model}>{model}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Carburant">
          <Select value={search.fuel ?? "all"} onValueChange={(value) => update("fuel", value)}>
            <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              {FUELS.map((fuel) => (
                <SelectItem key={fuel} value={fuel}>{fuel}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Transmission">
          <Select value={search.transmission ?? "all"} onValueChange={(value) => update("transmission", value)}>
            <SelectTrigger><SelectValue placeholder="Toutes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {TRANSMISSIONS.map((item) => (
                <SelectItem key={item} value={item}>{item}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Année minimum">
          <Select value={search.yearMin ? String(search.yearMin) : "all"} onValueChange={(value) => update("yearMin", value === "all" ? undefined : Number(value))}>
            <SelectTrigger><SelectValue placeholder="Toutes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {facets.years.map((year) => (
                <SelectItem key={year} value={String(year)}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Prix max / jour (DT)">
          <Input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder={facets.maxPrice ? String(facets.maxPrice) : "—"}
            value={search.priceMax ?? ""}
            onChange={(event) => update("priceMax", event.target.value === "" ? undefined : Number(event.target.value))}
          />
        </Field>
      </div>
    </div>
  );
}