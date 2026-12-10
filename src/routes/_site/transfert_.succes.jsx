import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/transfert_/succes")({
  validateSearch: (search) => ({ mode: typeof search.mode === "string" ? search.mode : undefined }),
  head: () => ({ meta: [{ title: "Transfert confirmé — HAMILA RENT A CAR" }] }),
  component: TransferSuccess,
});

function TransferSuccess() {
  const { mode } = Route.useSearch();
  const isCash = mode === "especes";

  return (
    <div className="mx-auto w-full max-w-[900px] px-5 py-20 md:px-10 md:py-28">
      <p className="label-mono text-[10px]">{isCash ? "Transfert enregistré" : "Paiement reçu"}</p>
      <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[0.01em] text-foreground">
        {isCash ? "Merci, votre transfert est enregistré" : "Merci, votre transfert est réservé"}
      </h1>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
        {isCash
          ? "Votre transfert est enregistré. Le montant se règle en espèces à l'agence : nous vous contactons pour confirmer l'heure et le point de rendez-vous."
          : "Votre paiement a bien été pris en compte. Le chauffeur est réservé : nous vous contactons pour confirmer l'heure et le point de rendez-vous à l'aéroport."}
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/"
          className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-body text-[11px] uppercase tracking-[0.14em] text-primary-foreground"
        >
          Retour à l'accueil
        </Link>
        <Link
          to="/catalogue"
          className="inline-flex h-12 items-center rounded-full border border-border px-7 font-body text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground"
        >
          Voir le catalogue
        </Link>
      </div>
    </div>
  );
}