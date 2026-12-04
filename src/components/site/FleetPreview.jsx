import { Link } from "@tanstack/react-router";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import VehicleCard from "@/components/site/VehicleCard";

export default function FleetPreview({ vehicles = [] }) {
  const contact = useSiteContact();

  return (
    <section className="border-b border-border/70">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label-mono">Catalogue</p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1] tracking-[-0.04em] text-foreground">
              Notre flotte
            </h2>
          </div>
          <Link
            to="/catalogue"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
          >
            Voir tout le catalogue →
          </Link>
        </div>

        {vehicles.length > 0 ? (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-border/70 bg-card/40 px-6 py-14 text-center md:px-12">
            <p className="label-mono text-[10px]">Catalogue en préparation</p>
            <p className="mx-auto mt-5 max-w-xl font-display text-2xl font-medium tracking-[-0.02em] text-foreground md:text-3xl">
              Les véhicules et leurs photos seront publiés très prochainement.
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Écrivez-nous sur WhatsApp pour connaître les modèles disponibles aujourd'hui et leurs tarifs.
            </p>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, quels véhicules sont disponibles ?")}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex h-11 items-center bg-foreground px-7 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
            >
              Nous écrire sur WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}