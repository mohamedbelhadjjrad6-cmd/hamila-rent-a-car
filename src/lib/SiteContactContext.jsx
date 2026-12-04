import { createContext, useContext } from "react";
import { DEFAULT_CONTACT } from "@/lib/contact";

export const SiteContactContext = createContext(DEFAULT_CONTACT);

export function useSiteContact() {
  return useContext(SiteContactContext);
}