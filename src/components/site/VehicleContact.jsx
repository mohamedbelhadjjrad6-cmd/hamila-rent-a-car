import { useSiteContact } from "@/lib/SiteContactContext";
import { telHref, whatsappHref } from "@/lib/contact";
import { vehicleTitle } from "@/lib/vehicle-format";

export default function VehicleContact({ vehicle, compact = false }) {
  const contact = useSiteContact();
  const title = vehicleTitle(vehicle);
  const message = `Bonjour HAMILA RENT A CAR, je suis intéressé par la ${title}${
    vehicle.plate ? ` (${vehicle.plate})` : ""
  }. Est-elle disponible ?`;

  if (compact) {
    return (
      <a
        href={whatsappHref(contact.whatsapp, message)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-11 items-center bg-foreground px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-background"
      >
        Réserver
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <a
        href={whatsappHref(contact.whatsapp, message)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-12 items-center justify-center bg-foreground px-7 font-mono text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
      >
        Réserver sur WhatsApp
      </a>
      <a
        href={telHref(contact.phone)}
        className="inline-flex h-12 items-center justify-center border border-border px-7 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground"
      >
        Appeler {contact.phone}
      </a>
    </div>
  );
}