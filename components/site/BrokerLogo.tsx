"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

/** Small broker mark. Homepage footer only, so the hero above it stays as approved. */
export default function BrokerLogo() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <Image
      src="/brand/stemmerman-logo.png"
      alt="Stemmerman Realty Group – Building Wealth Through Real Estate"
      width={2168}
      height={485}
      className="mt-6 block h-auto w-40 max-w-full"
    />
  );
}
