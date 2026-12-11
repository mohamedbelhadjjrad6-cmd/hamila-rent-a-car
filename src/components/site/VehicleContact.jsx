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
      <div className="flex items-center gap-2">
        <a
          href={whatsappHref(contact.whatsapp, message)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-[10px] border border-primary/25 px-4 text-[14px] font-semibold text-primary"
        >
          WhatsApp
        </a>
        <a
          href={telHref(contact.phone)}
          className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand px-4 text-[14px] font-semibold text-brand-foreground"
        >
          Appeler
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <a
        href={whatsappHref(contact.whatsapp, message)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-12 items-center justify-center rounded-[10px] border border-primary/25 px-6 text-[15px] font-semibold text-primary transition-colors hover:border-primary"
      >
        Poser une question sur WhatsApp
      </a>
      <a
        href={telHref(contact.phone)}
        className="tnum inline-flex h-12 items-center justify-center rounded-[10px] border border-border px-6 text-[15px] font-semibold text-primary transition-colors hover:border-input"
      >
        Appeler {contact.phone}
      </a>
    </div>
  );
}