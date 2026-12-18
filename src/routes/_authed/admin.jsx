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
        <div className="max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-[13px] font-medium text-muted-foreground">Accès restreint</p>
          <p className="mt-3 text-[20px] font-semibold text-primary">Cet espace est réservé à l'administrateur.</p>
          <p className="mt-2 text-[14px] text-muted-foreground">
            Connectez-vous avec le compte administrateur de HAMILA RENT A CAR pour gérer le catalogue.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-primary px-5 text-[14px] font-semibold text-primary-foreground"
          >
            Retour au site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="bg-primary text-primary-foreground lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:shrink-0">
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:flex-col lg:items-stretch lg:px-5 lg:py-6">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[20px] font-medium leading-none tracking-[-0.01em] text-primary-foreground">
              HAMILA
            </span>
            <span className="text-[12px] text-primary-foreground/60">Admin</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1 lg:mt-8 lg:flex-col lg:items-stretch lg:gap-0.5">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-[14px] font-medium text-primary-foreground/70 transition-colors hover:bg-white/6 hover:text-primary-foreground lg:min-h-0 lg:border-l-[3px] lg:border-transparent lg:rounded-none lg:px-4 lg:py-2.5"
                activeProps={{ className: "bg-white/10 text-primary-foreground lg:border-brand" }}
                activeOptions={{ exact: item.to === "/admin" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-1 lg:border-t lg:border-white/12 lg:pt-4">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-[14px] text-primary-foreground/70 transition-colors hover:text-primary-foreground lg:min-h-0 lg:px-4"
            >
              Voir le site
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-left text-[14px] text-primary-foreground/70 transition-colors hover:text-primary-foreground lg:min-h-0 lg:px-4"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-ui min-w-0 flex-1 px-5 py-8 md:px-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}