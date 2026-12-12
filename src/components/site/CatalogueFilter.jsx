import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="mt-8 flex flex-wrap items-end gap-4 border border-border/70 bg-card/40 p-4 md:p-5">
      <div className="flex min-w-[170px] flex-1 flex-col gap-2">
        <span className="label-mono text-[10px]">Marque</span>
        <Select value={brand} onValueChange={onBrandChange}>
          <SelectTrigger>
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

      <div className="flex min-w-[170px] flex-1 flex-col gap-2">
        <span className="label-mono text-[10px]">Modèle</span>
        <Select value={model} onValueChange={onModelChange}>
          <SelectTrigger>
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

      <div className="flex min-w-[170px] flex-1 flex-col gap-2">
        <span className="label-mono text-[10px]">Mon budget par jour (DT)</span>
        <Select
          value={selectedBudget === "" ? ALL : selectedBudget}
          onValueChange={(value) => onBudgetChange(value === ALL ? "" : value)}
        >
          <SelectTrigger>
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

      <div className="flex min-w-[170px] flex-1 flex-col gap-2">
        <span className="label-mono text-[10px]">Trier par</span>
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger>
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
        className="label-mono h-9 border border-border px-4 text-[10px] text-foreground transition-colors hover:border-foreground"
      >
        Réinitialiser
      </button>
    </div>
  );
}