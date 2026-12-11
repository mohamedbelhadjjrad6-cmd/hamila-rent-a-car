import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ = [
  {
    question: "Quels documents faut-il pour réserver ?",
    answer:
      "Un numéro de carte d'identité nationale à 8 chiffres, la photo de votre carte d'identité et un numéro de téléphone valide. Ces informations sont vérifiées au moment de la réservation.",
  },
  {
    question: "Comment vérifiez-vous la disponibilité ?",
    answer:
      "Le site contrôle la disponibilité réelle de chaque voiture sur vos dates, avant et après le paiement : une voiture déjà réservée n'apparaît pas sur la période choisie.",
  },
  {
    question: "Comment puis-je payer ?",
    answer:
      "En ligne par carte bancaire, en euros ou en dinars, ou en espèces à l'agence le jour de la prise en charge. Vous choisissez votre moyen de paiement dans le formulaire de réservation.",
  },
  {
    question: "Proposez-vous un transfert aéroport ?",
    answer:
      "Oui. Le transfert avec chauffeur se réserve séparément, en choisissant votre destination, la date et l'heure, avec le nombre de passagers et de bagages.",
  },
  {
    question: "Puis-je annuler une réservation ?",
    answer:
      "Contactez-nous sur WhatsApp ou par téléphone avec votre nom et vos dates : nous annulons la réservation dans notre système.",
  },
];

export default function FaqSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-10 md:py-24">
        <div>
          <p className="label-mono text-[10px]">Questions fréquentes</p>
          <h2 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
            Tout savoir avant de rouler
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Une autre question ? Écrivez-nous sur WhatsApp, nous répondons rapidement.
          </p>
        </div>

        <Accordion type="single" collapsible className="border-t border-border">
          {FAQ.map((item) => (
            <AccordionItem key={item.question} value={item.question} className="border-b border-border">
              <AccordionTrigger className="py-5 text-left font-body text-[15px] font-medium text-foreground hover:no-underline md:text-base">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}