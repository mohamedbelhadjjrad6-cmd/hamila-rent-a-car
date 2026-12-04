export const EMPTY_VALUE = "Non renseigné";

export function show(value) {
  if (value === 0) return "0";
  if (value === null || value === undefined || value === "") return EMPTY_VALUE;
  return value;
}

export function vehicleTitle(vehicle) {
  if (!vehicle) return "Véhicule";
  return [vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "Véhicule";
}

export function formatDT(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return `${new Intl.NumberFormat("fr-FR").format(value)} DT`;
}

export function formatKm(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return `${new Intl.NumberFormat("fr-FR").format(value)} km`;
}

export function specsLine(vehicle) {
  if (!vehicle) return "";
  return [vehicle.year, vehicle.fuel, vehicle.transmission].filter(Boolean).join(" · ");
}