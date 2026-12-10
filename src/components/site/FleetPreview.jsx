import { Link } from "@tanstack/react-router";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import VehicleCard from "@/components/site/VehicleCard";

export default function FleetPreview({ vehicles = [] }) {
  const contact = useSiteContact();

  return (
    <section>
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-6">
          <h2 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.9] tracking-[0.01em] text-foreground">
            Notre flotte
          </h2>
          <Link
            to="/catalogue"
            className="border-b border-foreground/30 pb-1 font-body text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground"
          >
            Voir tout le catalogue →
          </Link>
        </div>

        {vehicles.length > 0 ? (
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-border bg-card/40 px-6 py-14 text-center md:px-12">
            <p className="label-mono text-[10px]">Catalogue en préparation</p>
            <p className="mx-auto mt-5 max-w-xl font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold uppercase leading-[1] text-foreground">
              Les véhicules et leurs photos seront publiés très prochainement.
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Écrivez-nous sur WhatsApp pour connaître les modèles disponibles aujourd'hui et leurs tarifs.
            </p>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, quels véhicules sont disponibles ?")}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-7 font-body text-[11px] uppercase tracking-[0.14em] text-brand-foreground transition-opacity hover:opacity-90"
            >
              Nous écrire sur WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}