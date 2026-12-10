import { createFileRoute, Link } from "@tanstack/react-router";
import SiteLayout from "@/components/site/SiteLayout";
import { getSiteSettings } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/reservation/succes")({
  loader: () => getSiteSettings(),
  head: () => ({ meta: [{ title: "Réservation confirmée — HAMILA RENT A CAR" }] }),
  component: SuccessPage,
});

function SuccessPage() {
  const settings = Route.useLoaderData();

  return (
    <SiteLayout settings={settings}>
      <div className="mx-auto w-full max-w-[900px] px-5 py-20 md:px-10 md:py-28">
        <p className="label-mono text-[10px]">Paiement reçu</p>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
          Merci, votre voiture est réservée
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Votre paiement a bien été pris en compte. La voiture est désormais indisponible pour les autres clients.
          Nous vous contactons rapidement pour la remise du véhicule.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/compte"
            className="inline-flex h-12 items-center rounded-full bg-brand px-7 font-body text-[11px] uppercase tracking-[0.14em] text-brand-foreground"
          >
            Voir mes réservations
          </Link>
          <Link
            to="/catalogue"
            className="inline-flex h-12 items-center rounded-full border border-border px-7 font-body text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground"
          >
            Retour au catalogue
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}