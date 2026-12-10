import { createFileRoute } from "@tanstack/react-router";
import { useSiteContact } from "@/lib/SiteContactContext";
import { telHref, whatsappHref } from "@/lib/contact";
import { Facebook, Phone } from "lucide-react";
import LocationBlock from "@/components/site/LocationBlock";
import TransferForm from "@/components/site/TransferForm";
import { getSiteSettings, listTransferZones } from "@/lib/server-fns";
import { resolveEurRate } from "@/lib/currency";

export const Route = createFileRoute("/_site/contact")({
  loader: async () => {
    const [zones, settings] = await Promise.all([listTransferZones(), getSiteSettings()]);
    return { zones, eurRate: resolveEurRate(settings) };
  },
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
  const { zones, eurRate } = Route.useLoaderData();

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
          <p className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-foreground">WhatsApp</p>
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

      <LocationBlock />

      <div className="mt-12 border border-border/70 p-7 md:p-10">
        <p className="label-mono text-[10px]">Sans location de voiture</p>
        <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1] tracking-[-0.02em] text-foreground">
          Transfert aéroport avec chauffeur
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Un chauffeur vous attend à l'aéroport. Réservez uniquement votre transfert : destination, date et heure, nombre
          de passagers et de bagages.
        </p>
        <div className="mt-6">
          {zones.length > 0 ? (
            <TransferForm zones={zones} eurRate={eurRate} />
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Les tarifs de transfert arrivent bientôt. Contactez-nous sur WhatsApp pour organiser votre transfert dès
              maintenant.
            </p>
          )}
        </div>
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