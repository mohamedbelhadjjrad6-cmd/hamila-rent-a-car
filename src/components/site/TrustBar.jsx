const ITEMS = [
  { label: "Véhicules entretenus", value: "Flotte vérifiée" },
  { label: "Tarifs journaliers", value: "Prix en DT" },
  { label: "Réservation", value: "Directement par WhatsApp" },
  { label: "Assistance", value: "Pendant la location" },
];

export default function TrustBar() {
  return (
    <section className="border-b border-border/70">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 divide-x divide-border/70 md:grid-cols-4">
        {ITEMS.map((item) => (
          <div key={item.label} className="px-5 py-7 md:px-8 md:py-9">
            <p className="label-mono text-[10px]">{item.label}</p>
            <p className="mt-2 font-display text-sm font-medium tracking-[-0.01em] text-foreground md:text-base">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}