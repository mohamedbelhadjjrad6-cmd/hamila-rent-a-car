import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { whatsappHref } from "@/lib/contact";
import { useSiteContact } from "@/lib/SiteContactContext";

const HERO_IMAGE = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=80";

export default function Hero() {
  const contact = useSiteContact();

  return (
    <section className="relative isolate overflow-hidden border-b border-border/70">
      <Image
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />

      <div className="relative mx-auto flex min-h-[86svh] w-full max-w-[1440px] flex-col justify-end px-5 pb-16 pt-24 md:px-10 md:pb-24">
        <div className="reveal">
          <p className="label-mono">Location de voitures · Tunisie</p>
          <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7.5vw,6.25rem)] font-semibold leading-[0.92] tracking-[-0.045em] text-foreground">
            Trouvez votre voiture
            <br />
            <span className="text-muted-foreground">idéale en Tunisie</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Découvrez notre sélection de véhicules pour tous vos déplacements.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/catalogue"
              className="inline-flex h-12 items-center bg-foreground px-8 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
            >
              Découvrir nos voitures
            </Link>
            <a
              href={whatsappHref(contact.whatsapp, "Bonjour HAMILA RENT A CAR, je souhaite louer une voiture.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center border border-border px-8 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}