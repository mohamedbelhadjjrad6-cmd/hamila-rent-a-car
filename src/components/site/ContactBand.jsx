import { ArrowUpRight } from "lucide-react";
import { telHref, whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export default function ContactBand() {
  const contact = useSiteContact();

  const links = [
    {
      label: "WhatsApp",
      value: contact.phone,
      href: whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite des informations."),
      external: true,
      highlight: true,
    },
    {
      label: "Téléphone",
      value: contact.phoneSecondary,
      href: telHref(contact.phoneSecondary),
      external: false,
      highlight: false,
    },
    {
      label: "Facebook",
      value: "HAMILA Rent a Car",
      href: contact.facebook,
      external: true,
      highlight: false,
    },
  ];

  return (
    <section className="bg-foreground text-background">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <p className="font-body text-[10px] uppercase tracking-[0.16em] text-background/45">Contact</p>
        <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-background">
          Parlons de votre prochain trajet
        </h2>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-background/70">
          Une question sur un modèle, une durée ou un tarif ? Écrivez-nous sur WhatsApp, nous répondons rapidement.
        </p>

        <div className="mt-12 grid divide-y divide-background/15 border-t border-background/15 md:grid-cols-3 md:divide-x md:divide-y-0">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className="group flex items-center justify-between gap-4 px-0 py-6 md:px-8 md:py-8"
            >
              <span>
                <span className="block font-body text-[10px] uppercase tracking-[0.16em] text-background/45">
                  {link.label}
                </span>
                <span
                  className={`mt-2 block font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-none tracking-[0.01em] text-background transition-colors group-hover:text-brand ${
                    link.highlight ? "underline decoration-brand decoration-2 underline-offset-8" : ""
                  }`}
                >
                  {link.value}
                </span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-background/50 transition-colors group-hover:text-brand" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}