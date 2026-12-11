const TRANSMISSIONS = ["Automatique", "Manuelle"];

export const EMPTY_QUICK = { transmission: null, commercial: false };

export function matchesQuick(vehicle, quick) {
  return (
    (!quick.transmission || vehicle.transmission === quick.transmission) &&
    (!quick.commercial || vehicle.commercial === true)
  );
}

export default function CatalogueQuickFilters({ quick, onChange }) {
  const chipClass = (active) =>
    `h-10 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors ${
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-primary hover:border-input"
    }`;

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2.5">
      {TRANSMISSIONS.map((transmission) => {
        const active = quick.transmission === transmission;
        return (
          <button
            key={transmission}
            type="button"
            aria-pressed={active}
            onClick={() => onChange({ ...quick, transmission: active ? null : transmission })}
            className={chipClass(active)}
          >
            {transmission}
          </button>
        );
      })}

      <button
        type="button"
        aria-pressed={quick.commercial}
        onClick={() => onChange({ ...quick, commercial: !quick.commercial })}
        className={chipClass(quick.commercial)}
      >
        Véhicule commercial
      </button>
    </div>
  );
}