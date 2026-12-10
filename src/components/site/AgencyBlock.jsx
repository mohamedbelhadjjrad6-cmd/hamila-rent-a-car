import { Image } from "@/components/ui/image";
import { Phone } from "lucide-react";
import { telHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";
import { HERO_IMAGE } from "@/components/site/Hero";

export default function AgencyBlock() {
  const contact = useSiteContact();

  return (
    <section className="bg-ink text-background">
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 py-16 md:grid-cols-[7fr_5fr] md:gap-14 md:px-10 md:py-24">
        <div className="overflow-hidden rounded-md">
          <Image
            src={HERO_IMAGE}
            alt="La Kia Picanto de l'agence HAMILA RENT A CAR"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        <div>
          <p className="font-body text-[10px] uppercase tracking-[0.16em] text-background/45">Agence HAMILA</p>
          <p className="mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold uppercase leading-[0.95] tracking-[0.01em] text-background">
            Des véhicules entretenus, prêts à prendre la route.
          </p>
          <a
            href={telHref(contact.phone)}
            className="mt-8 inline-flex items-center gap-3 font-body text-lg font-medium text-background transition-colors hover:text-brand"
          >
            <Phone className="h-4 w-4" />
            {contact.phone}
          </a>
        </div>
      </div>
    </section>
  );
}