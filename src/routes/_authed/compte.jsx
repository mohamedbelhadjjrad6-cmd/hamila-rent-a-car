import { createFileRoute, Link } from "@tanstack/react-router";
import SiteLayout from "@/components/site/SiteLayout";
import { getSiteSettings } from "@/lib/server-fns";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/compte")({
  staleTime: 0,
  loader: async () => {
    const [settings, page] = await Promise.all([
      getSiteSettings(),
      base44.entities.Reservation.filter({}, { sort: "-created_date", limit: 50 }),
    ]);
    return { settings, reservations: page?.items ?? page ?? [] };
  },
  head: () => ({ meta: [{ title: "Mon compte — HAMILA RENT A CAR" }] }),
  component: AccountPage,
});

const STATUS = {
  "en attente": "border-amber-500/40 bg-amber-500/10 text-amber-700",
  "payée": "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
  "annulée": "border-red-500/40 bg-red-500/10 text-red-700",
};

function formatDay(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function optionsLabel(reservation) {
  const options = [];
  if (reservation.airport_pickup) options.push("Transfert aéroport");
  if (reservation.with_driver) options.push("Avec chauffeur");
  if (reservation.baby_seat) options.push("Siège bébé");
  return options.join(" · ");
}

function AccountPage() {
  const { settings, reservations } = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();

  return (
    <SiteLayout settings={settings}>
      <div className="mx-auto w-full max-w-[1100px] px-5 py-12 md:px-10 md:py-16">
        <p className="label-mono">Espace client</p>
        <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1] tracking-[-0.04em] text-foreground">
          Bonjour {user?.full_name || user?.email || ""}
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Retrouvez ici vos demandes de réservation et leur statut.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to="/catalogue"
            className="inline-flex h-11 items-center rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
          >
            Voir les voitures
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex h-11 items-center rounded-[10px] border border-primary/25 px-5 text-[14px] font-semibold text-primary transition-colors hover:border-primary"
          >
            Se déconnecter
          </button>
        </div>

        <div className="mt-12">
          <p className="label-mono text-[10px]">Mes réservations</p>

          {reservations.length === 0 ? (
            <div className="mt-4 border border-border bg-secondary/40 px-6 py-12 text-center">
              <p className="font-display text-xl font-medium tracking-[-0.02em] text-foreground">
                Aucune réservation pour le moment
              </p>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Choisissez une voiture dans le catalogue et envoyez votre demande depuis sa fiche.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border border border-border">
              {reservations.map((reservation) => (
                <div key={reservation.id} className="flex flex-wrap items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base font-medium text-foreground">
                      {reservation.vehicle_label || "Véhicule"}
                    </p>
                    <p className="label-mono mt-1 text-[10px]">
                      {formatDay(reservation.start_date)} → {formatDay(reservation.end_date)}
                    </p>
                    {optionsLabel(reservation) ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">{optionsLabel(reservation)}</p>
                    ) : null}
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                      STATUS[reservation.status] || STATUS["en attente"]
                    }`}
                  >
                    {reservation.status || "en attente"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}