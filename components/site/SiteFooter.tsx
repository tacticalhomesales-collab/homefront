import Link from "next/link";
import BrokerLogo from "@/components/site/BrokerLogo";
import { BROKER_LINE, TEAM_NAME } from "@/lib/siteCopy";

function EqualHousingMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M3 11 12 3l9 8" />
      <path d="M6 10.2V20h12v-9.8" />
      <path d="M9 13.5h6M9 16.8h6" strokeLinecap="round" />
    </svg>
  );
}

export default function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-white/10 px-4 pb-36 pt-8 text-xs leading-relaxed text-white/75">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold text-white/90">{TEAM_NAME}</p>
        <p className="mt-2 text-xs text-white/80">
          <span className="inline-flex items-center justify-center gap-1.5">
            <EqualHousingMark />
            <span>{BROKER_LINE}</span>
          </span>
        </p>
        <p className="mt-3 text-white/60">
          Licensed in California. HomeFront does not represent buyers or sellers outside California. If you are leaving the state, we will connect you with a trusted agent where you are headed.
        </p>
        <p className="mt-3">Mortgage services, coming in 2027.</p>
        <p className="mt-4">
          <Link href="/privacy-policy" className="underline underline-offset-2">Privacy</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/terms" className="underline underline-offset-2">Terms</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/do-not-sell" className="underline underline-offset-2">Do Not Sell or Share</Link>
        </p>
        <BrokerLogo />
      </div>
    </footer>
  );
}
