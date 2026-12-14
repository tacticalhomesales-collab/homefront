"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ContactTiles from "@/components/site/ContactTiles";
import LightFlow from "@/components/site/LightFlow";

const SCAN_DELAY_MS = 6200;

export default function ProgramsScanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const timeout = setTimeout(() => {
      const query = searchParams.toString();
      const target = query ? `/programs-results?${query}` : "/programs-results";
      router.replace(target);
    }, SCAN_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [router, searchParams]);

  return (
    <LightFlow>
      <ContactTiles offer="general" className="mb-4 mt-0" />
      <div className="flex flex-col items-center justify-start pb-6 text-[#14233a]">
        <div className="w-full text-center">
          <h1 className="text-[28px] font-bold text-[#1f6fa8]">Find Your Housing Benefits</h1>
          <p className="mt-2 text-base text-[#3e5166]">We use AI-powered search engines to scan federal, state, and local government websites for the most relevant housing programs for you.</p>
          <div className="mt-8 flex flex-col items-center">
            <div className="text-sm font-bold text-[#3e5166] mb-3">
              Scanning programs
            </div>

            <div className="w-full max-w-sm">
              <div className="relative h-2 w-full rounded-full bg-[#e7edf3] overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-[#1f6fa8] scan-bar" />
              </div>
            </div>

            <p className="mt-4 text-sm text-[#3e5166] max-w-xs text-center">
              Checking federal, state, local, and partner sites. This only takes a few seconds.
            </p>
          </div>
        </div>

        <style jsx>{`
          .scan-bar {
            animation: scanBar 1.4s ease-in-out infinite;
          }

          @keyframes scanBar {
            0% {
              transform: translateX(-120%);
            }
            50% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(120%);
            }
          }
        `}</style>
      </div>
    </LightFlow>
  );
}
