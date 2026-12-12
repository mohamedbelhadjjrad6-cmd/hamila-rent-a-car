import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "Voiture impeccable, propre et prête à l'heure. La réservation en ligne a pris deux minutes et l'équipe a répondu à mes questions sur WhatsApp le jour même.",
    name: "Mehdi B.",
    detail: "Tunis · Renault Clio",
  },
  {
    quote:
      "Nous avons été pris en charge à l'aéroport avec les bagages, sans attente. Le chauffeur était ponctuel et très courtois, je recommande pour un premier séjour en Tunisie.",
    name: "Sophie M.",
    detail: "Paris · Transfert aéroport",
  },
  {
    quote:
      "Des tarifs clairs, sans surprise à la restitution, et un véhicule récent. C'est devenu mon agence de référence pour mes déplacements professionnels à Sousse.",
    name: "Inès K.",
    detail: "Sousse · Kia Picanto",
  },
];

function Stars() {
  return (
    <div className="flex items-center gap-1 text-brand" aria-label="Note 5 sur 5">
      {[0, 1, 2, 3, 4].map((index) => (
        <Star key={index} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <p className="label-mono text-[10px]">Témoignages</p>
        <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
          Ils ont pris la route avec nous
        </h2>

        <div className="mt-12 grid gap-px bg-border md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="flex flex-col bg-background px-5 py-10 md:px-8 md:py-12">
              <Stars />
              <blockquote className="mt-6 flex-1 text-sm leading-relaxed text-foreground md:text-[15px]">
                « {item.quote} »
              </blockquote>
              <figcaption className="mt-8 border-t border-border pt-5">
                <p className="font-body text-sm font-medium text-foreground">{item.name}</p>
                <p className="label-mono mt-2 text-[10px]">{item.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}