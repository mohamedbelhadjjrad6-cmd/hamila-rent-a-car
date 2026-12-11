import { Baby, CalendarCheck, ShieldCheck, Tag } from "lucide-react";

const ITEMS = [
  { icon: ShieldCheck, title: "Véhicules entretenus", text: "Contrôlés avant chaque départ." },
  { icon: Tag, title: "Prix clairs en DT", text: "Tarif journalier, sans frais cachés." },
  { icon: Baby, title: "Siège bébé offert", text: "Sur simple demande à la réservation." },
  { icon: CalendarCheck, title: "Réservation 24h/24", text: "En ligne, confirmation immédiate." },
];

export default function TrustBar() {
  return (
    <section className="border-y border-border bg-muted">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 px-5 md:grid-cols-4 md:px-10 lg:px-16">
        {ITEMS.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`flex flex-col gap-3 py-8 md:py-12 ${
                index % 2 === 1 ? "border-l border-border pl-5" : ""
              } ${index > 1 ? "border-t border-border md:border-t-0" : ""} ${
                index > 0 ? "md:border-l md:border-border md:pl-8" : ""
              } md:pr-8`}
            >
              <Icon className="h-7 w-7 text-primary" strokeWidth={1.5} />
              <p className="text-[16px] font-semibold text-primary">{item.title}</p>
              <p className="text-[14px] leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}