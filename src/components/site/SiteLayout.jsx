import { Outlet, useRouterState } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import NativeTabBar from "@/components/site/NativeTabBar";
import { useIsNativeApp } from "@/lib/nativeApp";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { SiteContactContext } from "@/lib/SiteContactContext";
import { cn } from "@/lib/utils";

export default function SiteLayout({ settings, children }) {
  const native = useIsNativeApp();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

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
      <div
        className={cn(
          "overscroll-y-none flex min-h-screen flex-col bg-background",
          native && "native-tabbar-space"
        )}
      >
        <SiteHeader />
        <main className="flex-1">
          <div
            key={native ? pathname : undefined}
            className={native ? "native-route-enter overflow-x-clip" : undefined}
          >
            {children ?? <Outlet />}
          </div>
        </main>
        <SiteFooter />
        {native ? <NativeTabBar /> : null}
      </div>
    </SiteContactContext.Provider>
  );
}