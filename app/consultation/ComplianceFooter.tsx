import Image from "next/image";
import Link from "next/link";

function EqualHousingMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M3 11 12 3l9 8" />
      <path d="M6 10.2V20h12v-9.8" />
      <path d="M9 13.5h6M9 16.8h6" strokeLinecap="round" />
    </svg>
  );
}

export default function ComplianceFooter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <footer className={light ? "mt-10 border-t border-[rgba(20,35,58,0.14)] pt-4 pb-28 text-center text-xs leading-relaxed text-[#3e5166]" : "mt-10 border-t border-white/10 pt-4 pb-28 text-center text-xs leading-relaxed text-white/70"}>
      {light ? <Image src="/photos/stemmerman-realty.png" alt="Stemmerman Realty Group" width={960} height={241} className="mx-auto mb-4 h-auto w-[240px]" /> : null}
      <p className="text-balance">
        HomeFront Realty Group · Kienan Wubs, REALTOR® · DRE #02044387 · Brokered by Stemmerman Realty Group, DRE #02160224
      </p>
      <p className="mt-2 inline-flex items-center justify-center gap-1.5">
        <EqualHousingMark />
        <span>Equal Housing Opportunity</span>
      </p>
      <p className="mt-2">
        <Link href="/blog" className={light ? "underline underline-offset-2 hover:text-[#14233a]" : "underline underline-offset-2 hover:text-white"}>Market Brief</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/areas" className={light ? "underline underline-offset-2 hover:text-[#14233a]" : "underline underline-offset-2 hover:text-white"}>Areas</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/privacy-policy" className={light ? "underline underline-offset-2 hover:text-[#14233a]" : "underline underline-offset-2 hover:text-white"}>Privacy</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/terms" className={light ? "underline underline-offset-2 hover:text-[#14233a]" : "underline underline-offset-2 hover:text-white"}>Terms</Link>
      </p>
    </footer>
  );
}
