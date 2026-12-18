// Détecte l'app installée (WebView native iOS/Android).
// Toutes les adaptations de style natif passent par ici : le site web sur
// ordinateur et navigateur mobile reste strictement identique.
import { useEffect, useState } from "react";

let cached = null;

function detect() {
  if (typeof window === "undefined") return false;
  if (window.base44App) return true;
  try {
    return new URLSearchParams(window.location.search).get("base44_native") === "1";
  } catch {
    return false;
  }
}

export function isNativeApp() {
  if (cached === null) cached = detect();
  return cached;
}

export function nativePlatform() {
  if (typeof window === "undefined") return null;
  return window.base44App?.platform ?? null;
}

// false au premier rendu (identique au serveur), puis la vraie valeur après hydratation.
export function useIsNativeApp() {
  const [native, setNative] = useState(false);
  useEffect(() => setNative(isNativeApp()), []);
  return native;
}