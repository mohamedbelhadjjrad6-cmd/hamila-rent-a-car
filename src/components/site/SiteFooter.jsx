import { Link } from "@tanstack/react-router";
import { telHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import { useAuth } from "@/lib/AuthContext";

export default function SiteFooter() {
  const contact = useSiteContact();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <footer className="bg-[#0F2033] text-[#C9CFD8]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-14 md:px-10 lg:px-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[22px] font-medium leading-none tracking-[-0.01em] text-[#F6F4EF]">
                HAMILA
              </span>
              <span className="text-[12px] text-[#C9CFD8]">Rent a car</span>
            </div>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed">
              Location de voitures à Msaken, Tunisie. Une sélection de véhicules entretenus, des tarifs clairs en dinars.
            </p>
            <p className="mt-4 text-[14px]">{contact.address || "Msaken, Tunisie"}</p>
          </div>

          <div>
            <p className="text-[15px] font-semibold text-[#F6F4EF]">Navigation</p>
            <div className="mt-4 flex flex-col gap-3 text-[14px]">
              <Link to="/" className="transition-colors hover:text-[#F6F4EF]">Accueil</Link>
              <Link to="/catalogue" className="transition-colors hover:text-[#F6F4EF]">Catalogue</Link>
              <Link to="/transfert" className="transition-colors hover:text-[#F6F4EF]">Transfert aéroport</Link>
              <Link to="/contact" className="transition-colors hover:text-[#F6F4EF]">Contact</Link>
            </div>
          </div>

          <div>
            <p className="text-[15px] font-semibold text-[#F6F4EF]">Contact</p>
            <div className="mt-4 flex flex-col gap-3 text-[14px]">
              <a href={telHref(contact.phone)} className="tnum transition-colors hover:text-[#F6F4EF]">
                {contact.phone}
              </a>
              <a href={telHref(contact.phoneSecondary)} className="tnum transition-colors hover:text-[#F6F4EF]">
                {contact.phoneSecondary}
              </a>
              {contact.map ? (
                <a href={contact.map} target="_blank" rel="noreferrer" className="transition-colors hover:text-[#F6F4EF]">
                  Nous trouver
                </a>
              ) : null}
              <a href={contact.facebook} target="_blank" rel="noreferrer" className="transition-colors hover:text-[#F6F4EF]">
                Facebook
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-[13px] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} HAMILA RENT A CAR</p>
          {isAdmin ? (
            <Link to="/admin" className="transition-colors hover:text-[#F6F4EF]">
              Espace administrateur
            </Link>
          ) : null}
        </div>
      </div>
    </footer>
  );
}