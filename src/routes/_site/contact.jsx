import { createFileRoute, Link } from "@tanstack/react-router";
import { useSiteContact } from "@/lib/SiteContactContext";
import { mapEmbedHref, telHref, whatsappHref } from "@/lib/contact";
import { ArrowRight, Facebook, MapPin, MessageCircle, Phone } from "lucide-react";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact — HAMILA RENT A CAR" },
      { name: "description", content: "Contactez HAMILA RENT A CAR par WhatsApp ou par téléphone pour louer une voiture en Tunisie." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const contact = useSiteContact();
  const embed = mapEmbedHref(contact.map);

  const rows = [
    {
      icon: Phone,
      label: "Téléphone",
      value: contact.phone,
      href: telHref(contact.phone),
    },
    {
      icon: Phone,
      label: "Second numéro",
      value: contact.phoneSecondary,
      href: telHref(contact.phoneSecondary),
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: contact.whatsapp,
      href: whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture."),
      external: true,
    },
    {
      icon: Facebook,
      label: "Facebook",
      value: "HAMILA Rent a Car",
      href: contact.facebook,
      external: true,
    },
    {
      icon: MapPin,
      label: "Adresse",
      value: contact.address || "Msaken, Tunisie",
      href: contact.map,
      external: true,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16 lg:px-16">
      <h1 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
        Parlons de votre prochain trajet
      </h1>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
        Une question sur un modèle, une durée de location ou un tarif ? Écrivez-nous ou appelez-nous : nous vous répondons
        avec les disponibilités du moment.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="divide-y divide-border border-y border-border">
            {rows.map((row) => {
              const Icon = row.icon;
              const content = (
                <div className="flex items-center gap-4 py-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-muted-foreground">{row.label}</span>
                    <span className="tnum mt-0.5 block truncate text-[18px] font-semibold text-primary">
                      {row.value}
                    </span>
                  </span>
                </div>
              );
              return row.href ? (
                <a
                  key={row.label}
                  href={row.href}
                  target={row.external ? "_blank" : undefined}
                  rel={row.external ? "noreferrer" : undefined}
                  className="block transition-colors hover:text-brand"
                >
                  {content}
                </a>
              ) : (
                <div key={row.label}>{content}</div>
              );
            })}
          </div>

          <p className="mt-6 text-[14px] leading-relaxed text-muted-foreground">
            Indiquez-nous le modèle souhaité, les dates de location et le lieu de prise en charge. Nous confirmons la
            disponibilité et le tarif journalier en dinars tunisiens avant la réservation.
          </p>
        </div>

        <div className="lg:col-span-6">
          {embed ? (
            <div className="overflow-hidden rounded-[20px] border border-border">
              <iframe
                title="Emplacement de l'agence HAMILA RENT A CAR"
                src={embed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[4/3] w-full border-0"
              />
            </div>
          ) : null}
          {contact.map ? (
            <a
              href={contact.map}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-12 items-center gap-2 rounded-[10px] border border-primary/25 px-6 text-[15px] font-semibold text-primary transition-colors hover:border-primary"
            >
              <MapPin className="h-4 w-4" strokeWidth={1.5} />
              Ouvrir dans Google Maps
            </a>
          ) : null}
        </div>
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[20px] bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:p-10">
        <div>
          <h2 className="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.02em]">
            Transfert aéroport avec chauffeur
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-primary-foreground/70">
            Sans location de voiture : destination, date et heure, nombre de passagers et de valises.
          </p>
        </div>
        <Link
          to="/transfert"
          className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-[10px] bg-background px-6 text-[15px] font-semibold text-primary transition-opacity hover:opacity-90"
        >
          Réserver un transfert
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}