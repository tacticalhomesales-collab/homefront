"use client";

import { createContext, useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { IntentBanner } from "@/components/IntentVisuals";
import { rememberAttribution, trackReferralClick } from "@/lib/referrals/browser";

const ShareSheetModal = dynamic(() => import("./ShareSheetModal"), { ssr: false });

const MissionSelectContext = createContext<{
  selected: string | null;
  choose: (mission: string) => void;
} | null>(null);

export function HomeMissionGroup({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const choose = (mission: string) => {
    setSelected(mission);
    setTimeout(() => router.push(`/choose?mission=${mission}`), 120);
  };
  return <MissionSelectContext.Provider value={{ selected, choose }}>{children}</MissionSelectContext.Provider>;
}

export function HomeMissionButton({
  mission,
  label,
  children,
}: {
  mission: string;
  label: string;
  children: React.ReactNode;
}) {
  const group = useContext(MissionSelectContext);
  const selected = group?.selected === mission;
  return (
    <button
      type="button"
      tabIndex={0}
      className={[
        "rounded-lg border font-bold focus:outline-none focus-visible:ring-2 transition-all select-none shadow-md flex flex-col items-center justify-center text-center",
        selected
          ? "border-[#ff385c] bg-[#ff385c] text-white shadow-lg"
          : "border-white/15 bg-white/10 text-white hover:bg-[#ff385c] hover:border-[#ff385c] hover:text-white",
      ].join(" ")}
      style={{
        minHeight: 62,
        height: "auto",
        fontSize: "clamp(14px,3.4vw,16px)",
        padding: "0.55rem 0.9rem",
        width: "100%",
      }}
      aria-pressed={selected}
      aria-label={label}
      onClick={() => group?.choose(mission)}
    >
      {children}
    </button>
  );
}

export function HomeBadgeButton({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <button
      aria-label="Go to Share Page"
      onClick={() => router.push("/share")}
      className="group relative p-2 rounded-2xl outline-none border-2 border-transparent focus-visible:ring-2 focus-visible:ring-[#ff385c] transition-all"
      style={{ background: "none", border: "none", margin: 0, cursor: "pointer" }}
    >
      <span
        className="absolute inset-0 z-10 rounded-2xl pointer-events-none border-4 border-transparent group-hover:border-[#ff385c] group-active:border-[#ff385c] group-hover:shadow-[0_0_0_6px_rgba(255,56,92,0.18)] group-active:shadow-[0_0_0_10px_rgba(255,56,92,0.22)] transition-all duration-300"
        aria-hidden="true"
      ></span>
      {children}
    </button>
  );
}

export function HomeShareButton({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="hover:scale-105 transition mx-auto"
        aria-label="Share"
        style={{ width: 44, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      <ShareSheetModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function HomePushButton({
  href,
  ariaLabel,
  style,
  children,
}: {
  href: string;
  ariaLabel: string;
  style: React.CSSProperties;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <button
      className="hover:scale-105 transition mx-auto"
      aria-label={ariaLabel}
      style={style}
      onClick={() => router.push(href)}
    >
      {children}
    </button>
  );
}

/** Keeps ?mission= portal banner behavior without suspending the rest of the page. */
export function HomeMissionBanner() {
  const mission = useSearchParams().get("mission");
  if (!mission) return null;
  return (
    <div className="w-full sticky top-0 left-0 z-50 -mb-2">
      <IntentBanner intent={mission} />
    </div>
  );
}

/** Persist ?ref= for later lead attribution. Renders nothing. */
export function CapturePartnerRef() {
  const searchParams = useSearchParams();
  useEffect(() => {
    rememberAttribution(searchParams);
    const ref = searchParams.get("ref");
    if (!ref) return;
    trackReferralClick(ref, { productType: searchParams.get("product"), channel: "web" });
  }, [searchParams]);
  return null;
}
