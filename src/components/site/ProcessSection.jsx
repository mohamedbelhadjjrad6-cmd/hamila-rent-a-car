const STEPS = [
  {
    number: "01",
    title: "Choisissez votre véhicule",
    text: "Parcourez le catalogue, comparez les modèles et ouvrez la fiche complète de la voiture qui vous convient.",
  },
  {
    number: "02",
    title: "Réservez en direct",
    text: "Un message WhatsApp ou un appel suffit : nous confirmons la disponibilité et le tarif journalier en dinars.",
  },
  {
    number: "03",
    title: "Prenez la route",
    text: "Nous vous remettons le véhicule avec ses informations à jour, prêt pour votre trajet en Tunisie.",
  },
];

export default function ProcessSection() {
  return (
    <section className="border-b border-border/70">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <p className="label-mono">Comment ça marche</p>
        <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-foreground">
          Une location simple, sans détour
        </h2>

        <div className="mt-14 grid gap-px bg-border/70 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="bg-background px-6 py-10 md:px-8">
              <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground">{step.number}</p>
              <h3 className="mt-6 font-display text-xl font-medium tracking-[-0.02em] text-foreground">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}