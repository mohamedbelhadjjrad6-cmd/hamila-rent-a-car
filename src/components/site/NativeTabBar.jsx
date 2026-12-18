import { Link, useRouterState } from "@tanstack/react-router";
import { Car, Home, MessageCircle, Plane } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Accueil", to: "/", icon: Home, match: (path) => path === "/" },
  {
    label: "Catalogue",
    to: "/catalogue",
    icon: Car,
    match: (path) => path.startsWith("/catalogue") || path.startsWith("/vehicule"),
  },
  { label: "Transfert", to: "/transfert", icon: Plane, match: (path) => path.startsWith("/transfert") },
  { label: "Contact", to: "/contact", icon: MessageCircle, match: (path) => path.startsWith("/contact") },
];

// Barre d'onglets flottante de l'app installée (jamais sur le site web).
export default function NativeTabBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav
      aria-label="Navigation de l'application"
      className="fixed inset-x-3 z-50 flex items-stretch justify-between rounded-[18px] border border-border/70 bg-card/95 shadow-[0_8px_28px_rgba(0,0,0,0.16)] backdrop-blur-xl md:hidden"
      style={{
        bottom: "8px",
        paddingBottom: "max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px))",
      }}
    >
      {TABS.map((tab) => {
        const active = tab.match(pathname);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-[14px] px-1 pt-1.5 text-[14px] font-medium transition-colors",
              active ? "bg-secondary/70 text-foreground" : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.1 : 1.6} />
            <span className="leading-none">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}