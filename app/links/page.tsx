import type { Metadata } from "next";
import Link from "next/link";
import { BigCallButton, BigTextButton } from "@/components/site/BigContact";
import PartnerCodeDemo from "@/components/site/PartnerCodeDemo";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "HomeFront links",
  description: "Call, text, or open the main HomeFront pages from one mobile list.",
  path: "/links",
});

const links = [
  { href: "/find-programs", label: "Find programs you may qualify for" },
  { href: "/buying", label: "Buy a home" },
  { href: "/sell", label: "Sell a home" },
  { href: "/incentives", label: "Home buyer incentives" },
  { href: "/military-va", label: "Military & VA" },
  { href: "/areas", label: "Areas we serve" },
  { href: "/contractor-eyes", label: "Contractor Eyes" },
  { href: "/about", label: "About" },
];

export default function LinksPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-8 text-white">
      <h1 className="text-center text-3xl font-extrabold">HomeFront</h1>
      <p className="mt-2 text-center text-sm text-white/70">North San Diego County and Southwest Riverside County</p>
      <div className="mt-6 grid gap-3">
        <BigCallButton />
        <BigTextButton />
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="flex min-h-16 items-center justify-center rounded-2xl bg-white px-4 text-center text-lg font-bold text-[#0b0f14]">
            {link.label}
          </Link>
        ))}
      </div>
      <div className="mt-6">
        <PartnerCodeDemo />
      </div>
    </main>
  );
}
