import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RotateCcw } from "lucide-react";

export const ALL = "all";
export const SORT_NEW = "new";

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
}

export default function CatalogueFilter({
  vehicles,
  brand,
  model,
  budget,
  sort,
  onBrandChange,
  onModelChange,
  onBudgetChange,
  onSortChange,
}) {
  const brands = unique(vehicles.map((vehicle) => vehicle.brand));
  const models = unique(
    vehicles.filter((vehicle) => brand === ALL || vehicle.brand === brand).map((vehicle) => vehicle.model)
  );

  const prices = [
    ...new Set(vehicles.map((vehicle) => vehicle.price_per_day).filter((price) => typeof price === "number" && price > 0)),
  ].sort((a, b) => a - b);
  const selectedBudget = String(budget).trim();
  if (selectedBudget !== "" && !prices.includes(Number(selectedBudget))) {
    prices.push(Number(selectedBudget));
    prices.sort((a, b) => a - b);
  }

  return (
    <div className="mt-4 rounded-2xl border border-border bg-card p-4">
      <div className="grid gap-4 md:grid-cols-[repeat(4,minmax(0,1fr))_auto] md:items-end">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted-foreground">Marque</span>
          <Select value={brand} onValueChange={onBrandChange}>
            <SelectTrigger className="h-12 rounded-[10px] border-input text-[15px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Toutes les marques</SelectItem>
              {brands.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted-foreground">Modèle</span>
          <Select value={model} onValueChange={onModelChange}>
            <SelectTrigger className="h-12 rounded-[10px] border-input text-[15px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tous les modèles</SelectItem>
              {models.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted-foreground">Budget par jour (DT)</span>
          <Select
            value={selectedBudget === "" ? ALL : selectedBudget}
            onValueChange={(value) => onBudgetChange(value === ALL ? "" : value)}
          >
            <SelectTrigger className="h-12 rounded-[10px] border-input text-[15px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tous les budgets</SelectItem>
              {prices.map((price) => (
                <SelectItem key={price} value={String(price)}>
                  Jusqu'à {price} DT / jour
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted-foreground">Trier par</span>
          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger className="h-12 rounded-[10px] border-input text-[15px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SORT_NEW}>Nouveautés</SelectItem>
              <SelectItem value="price-asc">Prix croissant</SelectItem>
              <SelectItem value="price-desc">Prix décroissant</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <button
          type="button"
          onClick={() => {
            onBrandChange(ALL);
            onModelChange(ALL);
            onBudgetChange("");
            onSortChange(SORT_NEW);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold text-primary transition-colors hover:bg-muted"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          Réinitialiser
        </button>
      </div>
    </div>
  );
}