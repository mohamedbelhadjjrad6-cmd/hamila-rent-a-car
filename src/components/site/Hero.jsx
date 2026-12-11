import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export const HERO_IMAGE =
  "https://base44.app/api/apps/6b127c1d98adf92949e4c93a/files/mp/public/6b127c1d98adf92949e4c93a/5324e5b673717e7feaaa62695cafb10a_IMG_5328.jpeg";

export default function Hero() {
  const contact = useSiteContact();

  return (
    <section className="pt-10 md:pt-16">
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-5 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-16">
        <div className="lg:col-span-5">
          <p className="label-mono">Location de voitures · Msaken</p>

          <h1 className="reveal mt-4 font-display text-[clamp(2.5rem,5.2vw,5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-primary">
            Louez votre voiture idéale en Tunisie
          </h1>

          <p className="reveal reveal-delay-1 mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground md:text-lg">
            Une sélection de véhicules entretenus, des tarifs clairs en dinars et une réservation en ligne.
          </p>

          <div className="reveal reveal-delay-2 mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/catalogue"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-brand px-6 text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
            >
              Découvrir nos voitures
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-primary/25 px-6 text-[15px] font-semibold text-primary transition-colors hover:border-primary"
            >
              WhatsApp
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-muted-foreground lg:hidden">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" strokeWidth={1.5} />
              {contact.address || "Msaken, Tunisie"}
            </span>
            <span className="h-4 w-px bg-border" />
            <span>{contact.phone}</span>
          </div>
        </div>

        <div className="lg:col-span-7 lg:-mr-16">
          <div className="relative overflow-hidden rounded-2xl lg:rounded-r-none lg:rounded-l-[24px]">
            <Image
              src={HERO_IMAGE}
              alt="Voiture de location de l'agence HAMILA RENT A CAR"
              className="hero-photo aspect-[4/3] w-full object-cover lg:aspect-[16/11]"
            />
            <div className="absolute bottom-5 left-5 hidden items-center gap-3 rounded-xl border border-border bg-background/95 px-4 py-2.5 text-[14px] text-foreground backdrop-blur lg:flex">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                {contact.address || "Msaken, Tunisie"}
              </span>
              <span className="h-4 w-px bg-border" />
              <span>{contact.phone}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}