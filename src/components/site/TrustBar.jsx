const ITEMS = [
  { label: "Flotte", value: "Véhicules entretenus" },
  { label: "Tarifs", value: "Prix clairs en DT" },
  { label: "Options", value: "Avec ou sans chauffeur" },
  { label: "Réservation", value: "En ligne, 24h/24" },
];

export default function TrustBar() {
  return (
    <section className="bg-ink text-background">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 md:grid-cols-4">
        {ITEMS.map((item) => (
          <div
            key={item.label}
            className="border-b border-background/10 px-5 py-7 md:border-b-0 md:border-r md:px-8 md:py-10 md:last:border-r-0"
          >
            <p className="font-body text-[10px] uppercase tracking-[0.16em] text-background/45">{item.label}</p>
            <p className="mt-2 font-body text-[14px] font-medium leading-snug text-background md:text-[15px]">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}