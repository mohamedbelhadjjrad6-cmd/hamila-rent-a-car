import { MapPin, Phone } from "lucide-react";
import { mapEmbedHref, telHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export default function AgencyBlock() {
  const contact = useSiteContact();
  const embed = mapEmbedHref(contact.map);

  const rows = [
    { icon: MapPin, label: "Adresse", value: contact.address || "Msaken, Tunisie", href: contact.map, external: true },
    { icon: Phone, label: "Téléphone", value: contact.phone, href: telHref(contact.phone), external: false },
    { icon: Phone, label: "Second numéro", value: contact.phoneSecondary, href: telHref(contact.phoneSecondary), external: false },
  ];

  return (
    <section className="border-t border-border">
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-12 lg:gap-12 lg:px-16">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[clamp(2rem,3.4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
            L'agence HAMILA à Msaken
          </h2>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted-foreground">
            Venez récupérer votre voiture directement à l'agence. Nous vous remettons le véhicule avec ses informations à
            jour, prêt à prendre la route.
          </p>

          <div className="mt-8 divide-y divide-border border-y border-border">
            {rows.map((row) => {
              const Icon = row.icon;
              const content = (
                <>
                  <span className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {row.label}
                  </span>
                  <span className="mt-1 block text-[16px] font-semibold text-primary">{row.value}</span>
                </>
              );
              return row.href ? (
                <a
                  key={row.label}
                  href={row.href}
                  target={row.external ? "_blank" : undefined}
                  rel={row.external ? "noreferrer" : undefined}
                  className="block py-4 transition-colors hover:text-brand"
                >
                  {content}
                </a>
              ) : (
                <div key={row.label} className="py-4">
                  {content}
                </div>
              );
            })}
          </div>

          {contact.map ? (
            <a
              href={contact.map}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-primary/25 px-6 text-[15px] font-semibold text-primary transition-colors hover:border-primary"
            >
              <MapPin className="h-4 w-4" strokeWidth={1.5} />
              Ouvrir dans Google Maps
            </a>
          ) : null}
        </div>

        <div className="lg:col-span-7">
          {embed ? (
            <div className="overflow-hidden rounded-2xl border border-border">
              <iframe
                title="Emplacement de l'agence HAMILA RENT A CAR"
                src={embed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[4/3] w-full border-0"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}