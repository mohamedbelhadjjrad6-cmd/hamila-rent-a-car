import { MapPin } from "lucide-react";
import { mapEmbedHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export default function LocationBlock() {
  const contact = useSiteContact();
  const embed = mapEmbedHref(contact.map);

  if (!contact.map && !contact.address) return null;

  return (
    <section className="mt-12 overflow-hidden border border-border/70">
      <div className="grid md:grid-cols-[1fr_1.15fr]">
        <div className="p-7 md:p-10">
          <p className="label-mono text-[10px]">Nous trouver</p>
          <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1] tracking-[-0.02em] text-foreground">
            L'agence HAMILA
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            {contact.address || "Retrouvez notre agence sur la carte et venez récupérer votre voiture sur place."}
          </p>
          {contact.map ? (
            <a
              href={contact.map}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border px-6 font-body text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground"
            >
              <MapPin className="h-4 w-4" /> Ouvrir dans Google Maps
            </a>
          ) : null}
        </div>

        {embed ? (
          <iframe
            title="Emplacement de l'agence HAMILA RENT A CAR"
            src={embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[260px] w-full border-0 md:h-full md:min-h-[320px]"
          />
        ) : null}
      </div>
    </section>
  );
}