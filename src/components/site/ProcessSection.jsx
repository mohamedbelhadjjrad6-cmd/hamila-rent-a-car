const STEPS = [
  {
    number: "01",
    title: "Choisissez votre véhicule",
    text: "Parcourez le catalogue, comparez les modèles et ouvrez la fiche complète de la voiture qui vous convient.",
  },
  {
    number: "02",
    title: "Réservez en ligne",
    text: "Choisissez vos dates et vos options, puis validez votre réservation directement depuis la fiche du véhicule.",
  },
  {
    number: "03",
    title: "Prenez la route",
    text: "Nous vous remettons le véhicule avec ses informations à jour, prêt pour votre trajet en Tunisie.",
  },
];

export default function ProcessSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <p className="label-mono text-[10px]">Comment ça marche</p>
        <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
          Une location simple, sans détour
        </h2>

        <div className="mt-12 grid gap-px bg-border md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="group bg-background px-5 py-10 md:px-8 md:py-12">
              <p className="outline-number font-display text-[clamp(4rem,9vw,7rem)] font-bold leading-none transition-colors duration-300 group-hover:text-brand group-hover:[-webkit-text-stroke:0]">
                {step.number}
              </p>
              <h3 className="mt-6 font-display text-[clamp(1.6rem,2.4vw,2.25rem)] font-semibold uppercase leading-none tracking-[0.01em] text-foreground">
                {step.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}