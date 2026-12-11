import { telHref, whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export default function ContactBand() {
  const contact = useSiteContact();

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:px-16">
        <div>
          <p className="text-[13px] font-medium text-primary-foreground/60">Contact</p>
          <h2 className="mt-3 max-w-xl font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em]">
            Parlons de votre prochain trajet
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-primary-foreground/70">
            Une question sur un modèle, une durée ou un tarif ? Écrivez-nous sur WhatsApp, nous répondons rapidement.
          </p>
        </div>

        <div className="lg:text-right">
          <a
            href={telHref(contact.phone)}
            className="tnum font-display text-[clamp(2rem,4vw,2.75rem)] font-medium leading-none tracking-[-0.02em] transition-colors hover:text-brand"
          >
            {contact.phone}
          </a>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:justify-end">
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite des informations.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-[10px] bg-background px-6 text-[15px] font-semibold text-primary transition-opacity hover:opacity-90"
            >
              WhatsApp
            </a>
            <a
              href={telHref(contact.phoneSecondary)}
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-primary-foreground/40 px-6 text-[15px] font-semibold text-primary-foreground transition-colors hover:border-primary-foreground"
            >
              {contact.phoneSecondary}
            </a>
          </div>
          <a
            href={contact.facebook}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block text-[14px] text-primary-foreground/70 transition-colors hover:text-primary-foreground"
          >
            HAMILA Rent a Car sur Facebook
          </a>
        </div>
      </div>
    </section>
  );
}