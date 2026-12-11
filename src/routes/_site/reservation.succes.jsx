import { createFileRoute, Link } from "@tanstack/react-router";
import SiteLayout from "@/components/site/SiteLayout";
import { getSiteSettings } from "@/lib/server-fns";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_site/reservation/succes")({
  validateSearch: (search) => ({ mode: typeof search.mode === "string" ? search.mode : undefined }),
  loader: () => getSiteSettings(),
  head: () => ({ meta: [{ title: "Réservation confirmée — HAMILA RENT A CAR" }] }),
  component: SuccessPage,
});

const STEPS = [
  { title: "Nous vous contactons", text: "Nous vérifions votre réservation et vous confirmons la remise du véhicule." },
  { title: "Préparez votre carte d'identité", text: "La carte d'identité et son numéro seront vérifiés à l'agence." },
  { title: "Récupérez votre voiture", text: "Présentez-vous à l'agence de Msaken à la date choisie." },
];

function SuccessPage() {
  const settings = Route.useLoaderData();
  const { mode } = Route.useSearch();
  const isCash = mode === "especes";

  return (
    <SiteLayout settings={settings}>
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#DCEEE4]">
              <Check className="h-7 w-7 text-[#2F7D5B]" strokeWidth={1.5} />
            </span>
            <h1 className="mt-6 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
              {isCash ? "Votre demande est enregistrée" : "Votre voiture est réservée"}
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted-foreground">
              {isCash
                ? "Le montant se règle en espèces à l'agence lors de la remise du véhicule. Nous vous contactons rapidement pour confirmer."
                : "Votre paiement a bien été pris en compte. La voiture est désormais indisponible pour les autres clients."}
            </p>

            <div className="mt-10 border-l border-border pl-6">
              {STEPS.map((step, index) => (
                <div key={step.title} className="relative pb-8 last:pb-0">
                  <span className="absolute -left-[34px] top-0 flex h-4 w-4 items-center justify-center rounded-full bg-brand" />
                  <p className="text-[16px] font-semibold text-primary">
                    {index + 1}. {step.title}
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[20px] border border-border bg-card p-6 md:p-8">
              <p className="text-[13px] font-medium text-muted-foreground">Récapitulatif</p>
              <div className="mt-4 divide-y divide-border border-t border-border">
                <div className="flex items-center justify-between gap-4 py-4">
                  <span className="text-[14px] text-muted-foreground">Statut</span>
                  <span className="inline-flex items-center rounded-full bg-[#F3E4C4] px-3 py-1 text-[12px] font-semibold text-[#8A5A12]">
                    {isCash ? "En attente" : "Payée"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <span className="text-[14px] text-muted-foreground">Paiement</span>
                  <span className="text-[15px] font-semibold text-primary">
                    {isCash ? "Espèces à l'agence" : "En ligne (TND)"}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/compte"
                  className="inline-flex h-12 items-center rounded-[10px] bg-brand px-6 text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
                >
                  Voir mes réservations
                </Link>
                <Link
                  to="/catalogue"
                  className="inline-flex h-12 items-center rounded-[10px] border border-primary/25 px-6 text-[15px] font-semibold text-primary transition-colors hover:border-primary"
                >
                  Retour au catalogue
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}