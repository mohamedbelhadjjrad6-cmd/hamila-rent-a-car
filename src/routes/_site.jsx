import { createFileRoute, Outlet } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { getSiteSettings } from "@/lib/server-fns";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { SiteContactContext } from "@/lib/SiteContactContext";

export const Route = createFileRoute("/_site")({
  loader: () => getSiteSettings(),
  component: SiteLayout,
});

function SiteLayout() {
  const settings = Route.useLoaderData();
  const contact = {
    phone: settings?.phone || DEFAULT_CONTACT.phone,
    whatsapp: settings?.whatsapp || DEFAULT_CONTACT.whatsapp,
    facebook: settings?.facebook_url || DEFAULT_CONTACT.facebook,
  };

  return (
    <SiteContactContext.Provider value={contact}>
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </SiteContactContext.Provider>
  );
}