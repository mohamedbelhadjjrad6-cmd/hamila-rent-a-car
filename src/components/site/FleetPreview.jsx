import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import VehicleCard from "@/components/site/VehicleCard";

export default function FleetPreview({ vehicles = [] }) {
  const contact = useSiteContact();

  return (
    <section>
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-28 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2rem,3.4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.02em] text-primary">
            Notre flotte
          </h2>
          <Link
            to="/catalogue"
            className="group inline-flex items-center gap-2 text-[15px] font-semibold text-primary transition-colors hover:text-brand"
          >
            Voir tout le catalogue
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {vehicles.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-border bg-card px-6 py-16 text-center md:px-12">
            <p className="text-[13px] font-medium text-muted-foreground">Catalogue en préparation</p>
            <p className="mx-auto mt-4 max-w-xl font-display text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-snug tracking-[-0.02em] text-primary">
              Les véhicules et leurs photos seront publiés très prochainement.
            </p>
            <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Écrivez-nous sur WhatsApp pour connaître les modèles disponibles aujourd'hui et leurs tarifs.
            </p>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, quels véhicules sont disponibles ?")}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex h-12 items-center rounded-[10px] bg-brand px-6 text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
            >
              Nous écrire sur WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}