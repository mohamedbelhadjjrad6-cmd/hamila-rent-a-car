// Positionnement : on passe toujours sous le concurrent le moins cher.
export const UNDERBID_DT = 1;

export function roundDT(value) {
  return Math.max(1, Math.round(value));
}

export function average(values) {
  if (!values || values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function cheapestPrice(values) {
  if (!values || values.length === 0) return null;
  return Math.min(...values);
}

// Meilleure offre : le prix le plus bas du marché, moins 1 DT.
export function suggestedPrice(values) {
  const cheapest = cheapestPrice(values);
  if (cheapest === null) return null;
  return roundDT(cheapest - UNDERBID_DT);
}

export function competitorPricesByVehicle(prices) {
  const map = new Map();
  for (const item of prices ?? []) {
    if (!item.vehicle_id || typeof item.price_per_day !== "number") continue;
    const list = map.get(item.vehicle_id) ?? [];
    list.push(item.price_per_day);
    map.set(item.vehicle_id, list);
  }
  return map;
}