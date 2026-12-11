import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import TransferForm from "@/components/site/TransferForm";
import { getSiteSettings, listTransferZones } from "@/lib/server-fns";
import { resolveEurRate } from "@/lib/currency";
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

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-16 lg:px-16">
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
        <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary lg:col-span-6">
          Votre chauffeur vous attend
        </h1>
        <p className="max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground lg:col-span-6">
          Sans location de voiture : réservez uniquement votre transfert. Le tarif est fixe par destination et se règle en
          ligne ou en espèces.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="rounded-[20px] border border-border bg-card p-6 md:p-8 lg:col-span-7">
          <h2 className="text-[20px] font-semibold text-primary">Réserver mon transfert</h2>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Indiquez la destination, la date et l'heure, puis vos coordonnées.
          </p>
          <div className="mt-6">
            {zones.length > 0 ? (
              <TransferForm zones={zones} eurRate={eurRate} />
            ) : (
              <div className="rounded-2xl bg-muted p-8 text-center">
                <Clock className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                <p className="mt-3 font-display text-[24px] font-medium leading-snug tracking-[-0.02em] text-primary">
                  Tarifs bientôt disponibles
                </p>
                <p className="mt-2 text-[15px] text-muted-foreground">
                  Contactez-nous sur WhatsApp pour organiser votre transfert dès maintenant.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="self-start lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-[20px] border border-border bg-card p-6 md:p-7">
            <h3 className="text-[20px] font-semibold text-primary">Destinations</h3>
            {zones.length > 0 ? (
              <div className="mt-3 divide-y divide-border">
                {zones.map((zone) => (
                  <div key={zone.id} className="flex items-center justify-between gap-4 py-4">
                    <span className="text-[15px] text-primary">{zone.name}</span>
                    <span className="tnum text-[15px] font-semibold text-primary">{formatDT(zone.price)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-[15px] text-muted-foreground">Tarifs en cours de mise à jour.</p>
            )}

            <p className="mt-5 text-[14px] leading-relaxed text-muted-foreground">
              Tarif par trajet, véhicule et chauffeur inclus. Un aller-retour correspond à deux trajets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}