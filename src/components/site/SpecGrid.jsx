import { formatDT, show } from "@/lib/vehicle-format";

export default function SpecGrid({ vehicle }) {
  const rows = [
    ["Marque", show(vehicle.brand)],
    ["Modèle", show(vehicle.model)],
    ["Immatriculation", show(vehicle.plate)],
    ["Carburant", show(vehicle.fuel)],
    ["Transmission", show(vehicle.transmission)],
    ["Nombre de places", show(vehicle.seats)],
    [
      "Climatisation",
      vehicle.air_conditioning === true ? "Oui" : vehicle.air_conditioning === false ? "Non" : show(null),
    ],
    ["Prix par jour", formatDT(vehicle.price_per_day) ?? show(null)],
    ["Disponibilité", vehicle.available ? "Disponible" : "Loué"],
  ];

  return (
    <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="border-t border-border py-3.5">
          <p className="text-[13px] text-muted-foreground">{label}</p>
          <p className="mt-1 text-[16px] font-semibold text-primary">{value}</p>
        </div>
      ))}
    </div>
  );
}