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
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-12 md:gap-8 md:px-10 md:py-28 lg:px-16">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <h2 className="font-display text-[clamp(2rem,3.4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
              Tout savoir avant de rouler
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
              Une autre question ? Écrivez-nous sur WhatsApp, nous répondons rapidement.
            </p>
          </div>
        </div>

        <Accordion type="single" collapsible defaultValue={FAQ[0].question} className="md:col-span-8">
          {FAQ.map((item) => (
            <AccordionItem key={item.question} value={item.question} className="border-t border-border">
              <AccordionTrigger className="py-6 text-left text-[18px] font-medium text-primary hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-[40rem] pb-6 text-[16px] leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}