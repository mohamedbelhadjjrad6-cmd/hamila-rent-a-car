import { getRequest } from "@tanstack/react-start/server";

// Limitation de débit côté serveur, stockée en base (aucun état partagé en mémoire).
// Les clés sont anonymisées : on ne stocke ni l'e-mail ni l'adresse IP en clair.

async function hashKey(prefix, value) {
  const data = new TextEncoder().encode(`hamila:${prefix}:${value}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}:${hex.slice(0, 32)}`;
}

export async function valueThrottleKey(prefix, value) {
  return hashKey(prefix, String(value || "").trim().toLowerCase());
}

export async function clientThrottleKey(prefix) {
  const request = getRequest();
  const ip =
    request?.headers?.get("cf-connecting-ip") ||
    request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return hashKey(prefix, ip);
}

export async function isThrottled(base44, key, limit, windowMs) {
  const since = new Date(Date.now() - windowMs).toISOString();
  const hits = await base44.entities.Throttle.count({ key, created_date: { $gte: since } });
  return Number(hits) >= limit;
}

export async function recordHit(base44, key) {
  await base44.entities.Throttle.create({ key });
  // Nettoyage occasionnel des compteurs de plus de deux jours.
  if (Math.random() < 0.1) {
    const cutoff = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    await base44.entities.Throttle.deleteMany({ created_date: { $lt: cutoff } });
  }
}