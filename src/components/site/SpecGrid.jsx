import { formatDT, formatKm, show } from "@/lib/vehicle-format";

export default function SpecGrid({ vehicle }) {
  const rows = [
    ["Marque", show(vehicle.brand)],
    ["Modèle", show(vehicle.model)],
    ["Immatriculation", show(vehicle.plate)],
    ["Année", show(vehicle.year)],
    ["Motorisation", show(vehicle.engine)],
    ["Puissance du moteur", show(vehicle.power)],
    ["Carburant", show(vehicle.fuel)],
    ["Transmission", show(vehicle.transmission)],
    ["Nombre de places", show(vehicle.seats)],
    ["Nombre de portes", show(vehicle.doors)],
    [
      "Climatisation",
      vehicle.air_conditioning === true ? "Oui" : vehicle.air_conditioning === false ? "Non" : show(null),
    ],
    ["Kilométrage", formatKm(vehicle.mileage) ?? show(null)],
    ["Prix par jour", formatDT(vehicle.price_per_day) ?? show(null)],
    ["Disponibilité", vehicle.available ? "Disponible" : "Loué"],
  ];

  return (
    <div className="grid grid-cols-1 gap-px bg-border/70 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 bg-background px-4 py-3.5">
          <span className="label-mono text-[10px]">{label}</span>
          <span className="text-right text-sm text-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
}