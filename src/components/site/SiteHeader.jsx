import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { label: "Accueil", to: "/" },
  { label: "Catalogue", to: "/catalogue" },
  { label: "Transfert", to: "/transfert" },
  { label: "Contact", to: "/contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const contact = useSiteContact();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Link to="/" className="flex items-baseline gap-3" onClick={() => setOpen(false)}>
          <span className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">HAMILA</span>
          <span className="label-mono hidden text-[10px] sm:block">Rent a car</span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="label-mono transition-colors hover:text-foreground"
              activeProps={mounted ? { className: "!text-foreground" } : undefined}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden items-center gap-2 bg-foreground px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90 md:inline-flex"
            >
              Administration
            </Link>
          ) : null}
          {user ? (
            <Link
              to="/compte"
              className="hidden items-center gap-2 border border-border px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground md:inline-flex"
            >
              Mon compte
            </Link>
          ) : null}
          <a
            href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite des informations.")}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 bg-foreground px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90 md:inline-flex"
          >
            WhatsApp
          </a>
          <button
            type="button"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center border border-border text-foreground md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/70 md:hidden">
          <nav className="mx-auto flex w-full max-w-[1440px] flex-col px-5 py-4">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="label-mono border-b border-border/60 py-4 text-foreground last:border-0"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <Link
                to="/compte"
                onClick={() => setOpen(false)}
                className="label-mono mt-4 border border-border py-3.5 text-center text-foreground"
              >
                Mon compte
              </Link>
            ) : null}
            {isAdmin ? (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="mt-3 bg-foreground py-3.5 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-background"
              >
                Administration
              </Link>
            ) : null}
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite des informations.")}
              target="_blank"
              rel="noreferrer"
              className="mt-3 bg-foreground py-3.5 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-background"
            >
              WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}