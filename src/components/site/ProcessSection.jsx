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
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-28 lg:px-16">
        <h2 className="max-w-2xl font-display text-[clamp(2rem,3.4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
          Une location simple, sans détour
        </h2>

        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="border-t border-border pt-6">
              <p className="font-display text-[44px] font-medium leading-none tracking-[-0.02em] text-brand">
                {step.number}
              </p>
              <h3 className="mt-4 text-[20px] font-semibold text-primary">{step.title}</h3>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}