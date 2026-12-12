import ContactTrackingReady from "@/components/ContactTrackingReady";
import CookieBanner from "@/components/site/CookieBanner";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";

export default function SiteChrome({
  children,
  demo,
}: {
  children: React.ReactNode;
  demo: boolean;
}) {
  return (
    <>
      <SiteHeader />
      {demo ? (
        <p className="bg-amber-300 px-3 py-1 text-center text-xs font-semibold text-[#0b0f14]">
          Preview: a form shows a success message and does not send or save anything.
        </p>
      ) : null}
      {children}
      <SiteFooter />
      <CookieBanner />
      <ContactTrackingReady />
    </>
  );
}
