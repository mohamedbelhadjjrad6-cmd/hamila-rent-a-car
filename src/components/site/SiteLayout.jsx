import { Outlet } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { SiteContactContext } from "@/lib/SiteContactContext";

export default function SiteLayout({ settings, children }) {
  const contact = {
    phone: settings?.phone || DEFAULT_CONTACT.phone,
    phoneSecondary: settings?.phone_secondary || DEFAULT_CONTACT.phoneSecondary,
    whatsapp: settings?.whatsapp || DEFAULT_CONTACT.whatsapp,
    facebook: settings?.facebook_url || DEFAULT_CONTACT.facebook,
    address: settings?.address || DEFAULT_CONTACT.address,
    map: settings?.map_url || DEFAULT_CONTACT.map,
  };

  return (
    <SiteContactContext.Provider value={contact}>
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <main className="flex-1">{children ?? <Outlet />}</main>
        <SiteFooter />
      </div>
    </SiteContactContext.Provider>
  );
}