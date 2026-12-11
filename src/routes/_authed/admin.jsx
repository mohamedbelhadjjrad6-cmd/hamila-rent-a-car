import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const NAV = [
  { label: "Catalogue", to: "/admin" },
  { label: "Réservations", to: "/admin/reservations" },
  { label: "Transferts", to: "/admin/transferts" },
  { label: "Concurrence", to: "/admin/concurrence" },
  { label: "Réglages", to: "/admin/reglages" },
];

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md border border-border/70 bg-card/40 p-8 text-center">
          <p className="label-mono text-[10px]">Accès restreint</p>
          <p className="mt-4 font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
            Cet espace est réservé à l'administrateur.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Connectez-vous avec le compte administrateur de HAMILA RENT A CAR pour gérer le catalogue.
          </p>
          <Link to="/" className="mt-6 inline-flex h-11 items-center bg-foreground px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-background">
            Retour au site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-10">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">HAMILA</span>
            <span className="label-mono text-[10px]">Administration</span>
          </div>

          <nav className="flex items-center gap-6">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="label-mono text-[10px] transition-colors hover:text-foreground"
                activeProps={{ className: "!text-foreground" }}
                activeOptions={{ exact: item.to === "/admin" }}
              >
                {item.label}
              </Link>
            ))}
            <Link to="/" className="label-mono text-[10px] transition-colors hover:text-foreground">
              Voir le site
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
            >
              Déconnexion
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-5 py-10 md:px-10">
        <Outlet />
      </main>
    </div>
  );
}