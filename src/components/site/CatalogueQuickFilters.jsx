const CHIPS = [
  { key: "auto", label: "Automatique" },
  { key: "ac", label: "Climatisation" },
  { key: "seats", label: "7 places et +" },
  { key: "recent", label: "2020 et après" },
];

export const EMPTY_QUICK = { auto: false, ac: false, seats: false, recent: false };

export function matchesQuick(vehicle, quick) {
  return (
    (!quick.auto || vehicle.transmission === "Automatique") &&
    (!quick.ac || vehicle.air_conditioning === true) &&
    (!quick.seats || (vehicle.seats ?? 0) >= 7) &&
    (!quick.recent || (vehicle.year ?? 0) >= 2020)
  );
}

export default function CatalogueQuickFilters({ quick, onToggle }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-2.5">
      <span className="label-mono mr-1 text-[10px]">Filtres rapides</span>
      {CHIPS.map((chip) => {
        const active = Boolean(quick[chip.key]);
        return (
          <button
            key={chip.key}
            type="button"
            onClick={() => onToggle(chip.key)}
            aria-pressed={active}
            className={`rounded-full border px-4 py-2 font-body text-[12px] transition-colors ${
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-transparent text-foreground hover:border-foreground"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}