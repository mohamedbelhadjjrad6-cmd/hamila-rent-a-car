import { createFileRoute } from "@tanstack/react-router";
import { useSiteContact } from "@/lib/SiteContactContext";
import { telHref, whatsappHref } from "@/lib/contact";
import { Facebook, Phone } from "lucide-react";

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

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-20">
      <p className="label-mono">Contact</p>
      <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
        Parlons de votre prochain trajet
      </h1>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Une question sur un modèle, une durée de location ou un tarif ? Écrivez-nous sur WhatsApp ou appelez-nous
        directement : nous vous répondons avec les disponibilités du moment.
      </p>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <a
          href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture.")}
          target="_blank"
          rel="noreferrer"
          className="group border border-border/70 bg-card/40 p-7 transition-colors hover:border-foreground/40"
        >
          <p className="label-mono text-[10px]">WhatsApp</p>
          <p className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-foreground">Écrire sur WhatsApp</p>
          <p className="mt-2 text-sm text-muted-foreground">{contact.whatsapp}</p>
        </a>

        <a
          href={telHref(contact.phone)}
          className="group border border-border/70 bg-card/40 p-7 transition-colors hover:border-foreground/40"
        >
          <p className="label-mono text-[10px]">Téléphone</p>
          <p className="mt-4 inline-flex items-center gap-2 font-display text-xl font-medium tracking-[-0.02em] text-foreground">
            <Phone className="h-4 w-4" /> Appeler
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{contact.phone}</p>
        </a>

        <a
          href={contact.facebook}
          target="_blank"
          rel="noreferrer"
          className="group border border-border/70 bg-card/40 p-7 transition-colors hover:border-foreground/40"
        >
          <p className="label-mono text-[10px]">Réseaux</p>
          <p className="mt-4 inline-flex items-center gap-2 font-display text-xl font-medium tracking-[-0.02em] text-foreground">
            <Facebook className="h-4 w-4" /> Facebook
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Suivez nos véhicules et nos actualités</p>
        </a>
      </div>

      <div className="mt-12 border border-border/70 p-7 md:p-10">
        <p className="label-mono text-[10px]">Service séparé</p>
        <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1] tracking-[-0.02em] text-foreground">
          Transfert aéroport avec chauffeur
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Un chauffeur vous attend à l'aéroport et vous conduit à votre destination. Ce service se réserve à part, en
          dehors de la location d'une voiture : indiquez-nous votre vol, l'heure d'arrivée et votre destination.
        </p>
        <a
          href={whatsappHref(
            contact.whatsapp,
            "Bonjour HAMILA RENT A CAR, je souhaite réserver un transfert aéroport avec chauffeur."
          )}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 font-body text-[11px] uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
        >
          Demander un transfert
        </a>
      </div>

      <div className="mt-4 border border-border/70 p-7 md:p-10">
        <p className="label-mono text-[10px]">Informations pratiques</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Indiquez-nous le modèle souhaité, les dates de location et le lieu de prise en charge. Nous confirmons la
          disponibilité et le tarif journalier en dinars tunisiens avant la réservation.
        </p>
      </div>
    </div>
  );
}