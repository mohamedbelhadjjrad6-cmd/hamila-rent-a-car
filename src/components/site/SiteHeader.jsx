import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, MessageCircle, X } from "lucide-react";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { label: "Accueil", to: "/" },
  { label: "Catalogue", to: "/catalogue" },
  { label: "Transfert aéroport", to: "/transfert" },
  { label: "Contact", to: "/contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const contact = useSiteContact();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => setMounted(true), []);

  const waLink = whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite des informations.");

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:px-10 lg:px-16">
        <Link to="/" className="flex items-baseline gap-2.5" onClick={() => setOpen(false)}>
          <span className="font-display text-[22px] font-medium leading-none tracking-[-0.01em] text-primary">
            HAMILA
          </span>
          <span className="text-[12px] text-muted-foreground">Rent a car</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="border-b-2 border-transparent pb-1 text-[15px] font-medium text-muted-foreground transition-colors hover:text-primary"
              activeProps={mounted ? { className: "border-brand text-primary" } : undefined}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden text-[14px] font-medium text-muted-foreground transition-colors hover:text-primary lg:inline"
            >
              Administration
            </Link>
          ) : null}
          <Link
            to="/compte"
            className="hidden text-[14px] font-medium text-muted-foreground transition-colors hover:text-primary md:inline"
          >
            Mon compte
          </Link>
          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="hidden h-11 items-center gap-2 rounded-[10px] border border-primary/25 px-5 text-[14px] font-semibold text-primary transition-colors hover:border-primary md:inline-flex"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            WhatsApp
          </a>
          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/25 text-primary md:hidden"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <button
            type="button"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-border text-primary md:hidden"
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[72px] bottom-0 z-40 overflow-y-auto border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex w-full max-w-[1440px] flex-col px-5 py-6">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="border-b border-border py-4 text-[20px] font-medium text-primary last:border-0"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/compte"
              onClick={() => setOpen(false)}
              className="mt-6 rounded-[10px] border border-primary/25 py-3.5 text-center text-[15px] font-semibold text-primary"
            >
              Mon compte
            </Link>
            {isAdmin ? (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="mt-3 rounded-[10px] bg-primary py-3.5 text-center text-[15px] font-semibold text-primary-foreground"
              >
                Administration
              </Link>
            ) : null}
          </nav>
        </div>
      )}
    </header>
  );
}