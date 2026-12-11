// Règle de positionnement : on se place sous la moyenne des concurrents.
export const SUGGESTED_DISCOUNT = 0.1;

export function roundDT(value) {
  return Math.max(1, Math.round(value));
}

export function average(values) {
  if (!values || values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function suggestedPrice(averagePrice) {
  if (averagePrice === null || averagePrice === undefined) return null;
  return roundDT(averagePrice * (1 - SUGGESTED_DISCOUNT));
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