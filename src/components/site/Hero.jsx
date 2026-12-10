import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

export const HERO_IMAGE =
  "https://base44.app/api/apps/6b127c1d98adf92949e4c93a/files/mp/public/6b127c1d98adf92949e4c93a/2dffa9918227159b792803381f20b60f_picanto-1.jpeg";

export default function Hero() {
  const contact = useSiteContact();

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <Image
        src={HERO_IMAGE}
        alt="Kia Picanto de l'agence HAMILA RENT A CAR devant l'agence en Tunisie"
        className="absolute inset-0 h-full w-full object-cover object-[50%_60%]"
      />
      <div className="absolute inset-0 bg-ink/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />

      <div className="relative mx-auto flex min-h-[600px] w-full max-w-[1440px] flex-col justify-between px-5 pb-6 pt-16 md:min-h-[760px] md:px-10 md:pb-8 md:pt-24">
        <div className="max-w-5xl">
          <p className="reveal font-body text-[11px] uppercase tracking-[0.18em] text-background/70">
            Location de voitures · Tunisie
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.75rem,8.5vw,7.5rem)] font-bold uppercase leading-[0.9] tracking-[0.01em] text-background">
            <span className="reveal block">Louez votre</span>
            <span className="reveal reveal-delay-1 block">
              voiture <span className="text-brand">idéale</span>
            </span>
            <span className="reveal reveal-delay-2 block">en Tunisie</span>
          </h1>

          <p className="reveal reveal-delay-3 mt-6 max-w-md font-body text-base leading-relaxed text-background/85 md:text-lg">
            Découvrez notre sélection de véhicules pour tous vos déplacements.
          </p>

          <div className="reveal reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/catalogue"
              className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-brand px-8 font-body text-[12px] font-medium uppercase tracking-[0.14em] text-brand-foreground transition-opacity hover:opacity-90"
            >
              Découvrir nos voitures
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-14 items-center justify-center rounded-full border border-background/40 px-8 font-body text-[12px] font-medium uppercase tracking-[0.14em] text-background transition-colors hover:border-background"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-14 flex items-end justify-between gap-6 border-t border-background/20 pt-5">
          <p className="font-body text-[10px] uppercase tracking-[0.16em] text-background/60 md:text-[11px]">
            Agence HAMILA · Location de voitures
          </p>
          <p className="hidden items-center gap-3 font-body text-[10px] uppercase tracking-[0.16em] text-background/60 md:flex">
            Défiler
            <span className="h-10 w-px bg-background/40" />
          </p>
        </div>
      </div>
    </section>
  );
}