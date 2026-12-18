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
    `inline-flex min-h-11 items-center rounded-full border px-4 font-body text-[14px] transition-colors md:min-h-9 md:text-[12px] ${
      active
        ? "border-foreground bg-foreground text-background"
        : "border-border bg-transparent text-foreground hover:border-foreground"
    }`;

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2.5">
      <span className="label-mono mr-1 text-[10px]">Filtres rapides</span>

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
        Voiture commerciale
      </button>
    </div>
  );
}