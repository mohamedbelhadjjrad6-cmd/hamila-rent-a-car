import { Link } from "@tanstack/react-router";
import { Facebook, MapPin, Phone } from "lucide-react";
import { telHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import { useAuth } from "@/lib/AuthContext";

export default function SiteFooter() {
  const contact = useSiteContact();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-14 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">HAMILA</p>
            <p className="label-mono mt-1 text-[10px]">Rent a car</p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Location de voitures en Tunisie. Une sélection de véhicules entretenus, des tarifs clairs en dinars.
            </p>
          </div>

          <div>
            <p className="label-mono">Navigation</p>
            <div className="mt-4 flex flex-col gap-3">
              <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Accueil</Link>
              <Link to="/catalogue" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Catalogue</Link>
              <Link to="/transfert" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Transfert</Link>
              <Link to="/contact" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Contact</Link>
            </div>
          </div>

          <div>
            <p className="label-mono">Contact</p>
            <div className="mt-4 flex flex-col gap-3">
              <a href={telHref(contact.phone)} className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                <Phone className="h-3.5 w-3.5" /> {contact.phone}
              </a>
              <a href={telHref(contact.phoneSecondary)} className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                <Phone className="h-3.5 w-3.5" /> {contact.phoneSecondary}
              </a>
              {contact.map ? (
                <a href={contact.map} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {contact.address || "Nous trouver"}
                </a>
              ) : null}
              <a href={contact.facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                <Facebook className="h-3.5 w-3.5" /> Facebook
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border/70 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="label-mono text-[10px]">© {new Date().getFullYear()} HAMILA RENT A CAR</p>
          {isAdmin ? (
            <Link to="/admin" className="label-mono text-[10px] transition-colors hover:text-foreground">
              Espace administrateur
            </Link>
          ) : null}
        </div>
      </div>
    </footer>
  );
}