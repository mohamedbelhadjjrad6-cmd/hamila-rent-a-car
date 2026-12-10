import { createFileRoute } from "@tanstack/react-router";
import TransferForm from "@/components/site/TransferForm";
import { getSiteSettings, listTransferZones } from "@/lib/server-fns";
import { resolveEurRate } from "@/lib/currency";
import { useSiteContact } from "@/lib/SiteContactContext";
import { whatsappHref } from "@/lib/contact";
import { formatDT } from "@/lib/vehicle-format";

export const Route = createFileRoute("/_site/transfert")({
  loader: async () => {
    const [zones, settings] = await Promise.all([listTransferZones(), getSiteSettings()]);
    return { zones, eurRate: resolveEurRate(settings) };
  },
  head: () => ({
    meta: [
      { title: "Transfert aéroport — HAMILA RENT A CAR" },
      {
        name: "description",
        content: "Réservez votre transfert aéroport en Tunisie avec chauffeur : tarif fixe par destination, passagers et bagages.",
      },
    ],
  }),
  component: TransferPage,
});

function TransferPage() {
  const { zones, eurRate } = Route.useLoaderData();
  const contact = useSiteContact();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-20">
      <p className="label-mono">Transfert aéroport</p>
      <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
        Votre chauffeur vous attend
      </h1>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Sans location de voiture : réservez uniquement votre transfert. Indiquez la destination, la date et l'heure, le
        nombre de passagers et de bagages — le tarif est fixe et se règle en ligne.
      </p>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="border border-border/70 bg-card/40 p-6 md:p-8">
          <p className="label-mono text-[10px]">Réservation</p>
          <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-[1] tracking-[-0.02em] text-foreground">
            Réserver mon transfert
          </h2>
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

        <div className="border border-border/70 p-6 md:p-8">
          <p className="label-mono text-[10px]">Destinations</p>
          {zones.length > 0 ? (
            <div className="mt-4 divide-y divide-border/70">
              {zones.map((zone) => (
                <div key={zone.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="text-sm text-foreground">{zone.name}</span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {formatDT(zone.price)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Tarifs en cours de mise à jour.</p>
          )}

          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Tarif par trajet, véhicule et chauffeur inclus. Un aller-retour correspond à deux trajets.
          </p>

          <a
            href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite un transfert aéroport.")}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex h-11 items-center justify-center border border-border px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-foreground"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}