import { createFileRoute, Link } from "@tanstack/react-router";
import { listTransferZones } from "@/lib/server-fns";
import TransferForm from "@/components/site/TransferForm";
import { useSiteContact } from "@/lib/SiteContactContext";
import { whatsappHref } from "@/lib/contact";

export const Route = createFileRoute("/_site/transfert")({
  loader: () => listTransferZones(),
  head: () => ({
    meta: [
      { title: "Transfert aéroport — HAMILA RENT A CAR" },
      {
        name: "description",
        content:
          "Transfert aéroport avec chauffeur en Tunisie : arrivée, départ ou aller-retour, réservation et paiement en ligne.",
      },
    ],
  }),
  component: TransferPage,
});

function TransferPage() {
  const zones = Route.useLoaderData();
  const contact = useSiteContact();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-10 md:py-20">
      <p className="label-mono">Service séparé</p>
      <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold uppercase leading-[0.94] tracking-[0.01em] text-foreground">
        Transfert aéroport avec chauffeur
      </h1>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        Un chauffeur vous attend à l'aéroport avec votre nom et vous conduit à votre destination, ou vient vous
        chercher pour votre vol retour. Service indépendant de la location d'une voiture, réservé et payé en ligne.
      </p>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="border border-border/70 bg-secondary/30 p-6 md:p-8">
          <p className="label-mono text-[10px]">Comment ça marche</p>
          <ol className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <li>
              <span className="font-display text-base font-medium text-foreground">1.</span> Choisissez votre
              destination et le sens du transfert.
            </li>
            <li>
              <span className="font-display text-base font-medium text-foreground">2.</span> Indiquez la date, l'heure
              et le nombre de passagers.
            </li>
            <li>
              <span className="font-display text-base font-medium text-foreground">3.</span> Payez en ligne : le
              chauffeur est réservé.
            </li>
          </ol>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Une question ou un vol particulier ?{" "}
            <a
              href={whatsappHref(
                contact.whatsapp,
                "Bonjour HAMILA RENT A CAR, j'ai une question sur le transfert aéroport."
              )}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              Écrivez-nous sur WhatsApp
            </a>
            .
          </p>
        </div>

        <div className="border border-border bg-card/40 p-6 md:p-8">
          <p className="label-mono text-[10px]">Réservation du transfert</p>
          {zones.length === 0 ? (
            <div className="mt-5">
              <p className="font-display text-xl font-medium tracking-[-0.02em] text-foreground">
                Les tarifs arrivent bientôt
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Contactez-nous sur WhatsApp pour organiser votre transfert dès maintenant.
              </p>
            </div>
          ) : (
            <div className="mt-5">
              <TransferForm zones={zones} />
            </div>
          )}
        </div>
      </div>

      <p className="mt-10 text-xs text-muted-foreground">
        Vous cherchez aussi une voiture ?{" "}
        <Link to="/catalogue" className="underline decoration-border underline-offset-4 hover:text-foreground">
          Voir le catalogue
        </Link>
      </p>
    </div>
  );
}