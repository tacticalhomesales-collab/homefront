import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import LeadCapture from "@/components/site/LeadCapture";
import ContactTrackingReady from "@/components/ContactTrackingReady";

const description =
  "Kienan Wubs, founder of HomeFront Realty Group and TheHomeFront.ai, is a retired U.S. Marine Corps Gunnery Sergeant with an MBA. He is a licensed California general contractor and a California REALTOR® serving North San Diego County.";

export const metadata: Metadata = {
  title: "About the founder | HomeFront Realty Group",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About the founder | HomeFront Realty Group",
    description,
    url: "/about",
    siteName: "HomeFront",
    type: "website",
    images: [
      {
        url: "/homefront-badge.png",
        width: 1200,
        height: 630,
        alt: "HomeFront veteran-led North County San Diego real estate team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About the founder | HomeFront Realty Group",
    description,
    images: ["/homefront-badge.png"],
  },
};

export default function AboutPage() {
  return (
    <main
      className="mx-auto max-w-[760px] px-5 pb-6 pt-5 text-white"
      style={{ fontFamily: "system-ui", lineHeight: 1.45 }}
    >
      <ContactTrackingReady />
      <h1 className="text-[1.65rem] font-bold leading-tight">About the founder</h1>
      <p className="mt-2 text-[15px] leading-snug text-white/85">
        Kienan Wubs is the founder of HomeFront Realty Group and TheHomeFront.ai. He is a retired U.S. Marine Corps Gunnery Sergeant with an MBA, a licensed California general contractor, and a licensed California real estate agent (REALTOR®).
      </p>
      <Image
        src="/homefront-team-sharp.jpg"
        width={1122}
        height={720}
        sizes="(min-width: 768px) 720px, 100vw"
        alt="The three members of the HomeFront real estate team"
        priority
        className="mt-4 h-auto w-full rounded-xl"
      />
      <h2 className="mt-5 text-base font-semibold">Background</h2>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[15px] leading-snug text-white/85">
        <li>Marine GySgt (Ret.)</li>
        <li>MBA</li>
        <li>Licensed California general contractor</li>
        <li>California REALTOR®</li>
      </ul>
      <h2 className="mt-5 text-base font-semibold">What HomeFront does</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-white/85">
        HomeFront Realty Group serves North San Diego County and Southwest Riverside County — Fallbrook, Oceanside, Vista, Bonsall, Escondido, Temecula, and Murrieta — including households moving for Camp Pendleton. The team is licensed in California.
      </p>
      <p className="mt-4 text-[15px] font-semibold leading-snug">Mortgage services, coming in 2027.</p>
      <h2 className="mt-8 text-base font-semibold">Sold homes</h2>
      <p className="mt-1.5 text-sm leading-snug text-white/70">
        City only. Placeholder photos until cleared listing photos are added. No prices and no client names.
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {["Fallbrook", "Oceanside", "Vista", "Bonsall", "Escondido", "Temecula", "Murrieta"].map((city) => (
          <li key={city} className="overflow-hidden rounded-xl border border-white/15">
            <div className="flex aspect-[4/3] items-center justify-center bg-white/5 text-sm text-white/70">Photo placeholder</div>
            <p className="px-3 pt-3 font-semibold">{city}</p>
            <p className="px-3 pb-3 text-xs text-white/60">Sold · Placeholder</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <LeadCapture source="about" />
      </div>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">
          Request a free consultation
        </Link>
      </p>
      <ComplianceFooter />
    </main>
  );
}
