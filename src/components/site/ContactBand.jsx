import { Facebook, Phone } from "lucide-react";
import { telHref, whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export default function ContactBand() {
  const contact = useSiteContact();

  return (
    <section className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
      <div className="grid gap-10 border border-border/70 bg-card/50 px-6 py-12 md:grid-cols-[1.2fr_1fr] md:items-center md:px-14 md:py-16">
        <div>
          <p className="label-mono">Contact</p>
          <h2 className="mt-4 font-display text-[clamp(1.9rem,3.5vw,3rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-foreground">
            Parlons de votre prochain trajet
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Une question sur un modèle, une durée ou un tarif ? Écrivez-nous sur WhatsApp, nous répondons rapidement.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <a
            href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center justify-center bg-foreground px-7 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
          >
            WhatsApp
          </a>
          <a
            href={telHref(contact.phone)}
            className="inline-flex h-12 items-center justify-center gap-2 border border-border font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground"
          >
            <Phone className="h-3.5 w-3.5" /> {contact.phone}
          </a>
          <a
            href={telHref(contact.phoneSecondary)}
            className="inline-flex h-12 items-center justify-center gap-2 border border-border font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground"
          >
            <Phone className="h-3.5 w-3.5" /> {contact.phoneSecondary}
          </a>
          <a
            href={contact.facebook}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 border border-border font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <Facebook className="h-3.5 w-3.5" /> Facebook
          </a>
        </div>
      </div>
    </section>
  );
}