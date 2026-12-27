"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import AppShell from "../../components/AppShell";

const RENTAL_TYPES = ["Single-Family", "Condo", "Townhome", "Multi-Family", "Commercial", "Other"] as const;

export default function RentalPropertyPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const [location, setLocation] = useState("");
  const [rentalType, setRentalType] = useState("");
  const [units, setUnits] = useState("");

  const [pressed, setPressed] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);

  const onSubmitLocation = () => {
    if (!location.trim() || pressed) return;
    setPressed(true);
    setTimeout(() => {
      setPressed(false);
      setStep(2);
    }, 120);
  };

  const onPickRentalType = (value: string) => {
    if (pressed) return;
    setActiveLabel(value);
    setPressed(true);
    setRentalType(value);

    setTimeout(() => {
      setPressed(false);
      setActiveLabel(null);
      // If multi-family, ask for units
      if (value === "Multi-Family") {
        setStep(3);
      } else {
        // Skip to rental-timeline (manage/landlord timing) before rental status
        const q = new URLSearchParams();
        for (const [k, v] of sp.entries()) q.set(k, v);
        q.set("rental_location", location);
        q.set("rental_type", value);
        q.set("rental_units", "1");
        router.push(`/rental-timeline?${q.toString()}`);
      }
    }, 120);
  };

  const onSubmitUnits = () => {
    if (!units.trim() || pressed) return;

    const q = new URLSearchParams();
    for (const [k, v] of sp.entries()) q.set(k, v);
    q.set("rental_location", location);
    q.set("rental_type", rentalType);
    q.set("rental_units", units);

    const href = `/rental-timeline?${q.toString()}`;
    setPressed(true);
    setTimeout(() => router.push(href), 120);
  };

  const GridButton = ({ label, onClick }: { label: string; onClick: () => void }) => {
    const isActive = activeLabel === label;

    return (
      <button
        type="button"
        disabled={pressed}
        onClick={onClick}
        className={[
          "w-full py-4 rounded-2xl text-[18px] font-extrabold transition active:scale-[0.99]",
          "select-none touch-manipulation",
          isActive
            ? "bg-[#ff385c] text-white shadow-[0_10px_30px_rgba(255,56,92,0.25)]"
            : pressed
            ? "bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
            : "border border-white/15 bg-white/10 text-white hover:bg-white/15 cursor-pointer",
        ].join(" ")}
      >
        {label}
      </button>
    );
  };

  return (
    <AppShell>
      <div
        className="w-full max-w-md relative mx-auto text-center px-4 pt-0 pb-10"
        style={{ marginTop: "0.25rem" }}
      >
        <div className="flex flex-col items-center justify-center pointer-events-none mb-2">
          <h1 className="text-2xl font-extrabold tracking-tight leading-none text-white mb-0.5">
            {step === 1 && "Property Location"}
            {step === 2 && "Property Type"}
            {step === 3 && "Number of Units"}
          </h1>
          <p className="mt-1 text-sm font-semibold text-white/70">
            {step === 1 && "Where is your rental property?"}
            {step === 2 && "What type of property?"}
            {step === 3 && "How many units?"}
          </p>
        </div>

        {/* Step 1: Location Input */}
        {step === 1 && (
          <form
            className="mt-3 relative z-50 flex flex-col items-center gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitLocation();
            }}
          >
            <div className="w-full max-w-xs">
              <label className="block">
                <span className="sr-only">City or ZIP Code</span>
              <input
                id="postal-code"
                name="postal-code"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                autoComplete="postal-code"
                placeholder="City or ZIP Code"
                className="w-full px-4 py-2.5 rounded-2xl border border-white/15 bg-white/10 text-white text-base font-extrabold placeholder:text-white/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#ff385c]/30"
              />
              </label>
            </div>
            <div className="w-full max-w-xs">
              <button
                type="submit"
                disabled={!location.trim() || pressed}
                className={[
                  "w-full py-2.5 rounded-xl text-[15px] font-extrabold transition active:scale-[0.99]",
                  "select-none touch-manipulation",
                  !location.trim() || pressed
                    ? "bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
                    : "border border-white/15 bg-white/10 text-white hover:bg-white/15 cursor-pointer",
                ].join(" ")}
              >
                Next
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Property Type */}
        {step === 2 && (
          <div className="mt-3 relative z-50 flex flex-col items-center">
            <div className="w-full max-w-xs grid grid-cols-2 gap-3">
              {RENTAL_TYPES.map((type) => (
                <GridButton key={type} label={type} onClick={() => onPickRentalType(type)} />
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Units (multi-family only) */}
        {step === 3 && (
          <form
            className="mt-3 relative z-50 flex flex-col items-center gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitUnits();
            }}
          >
            <div className="w-full max-w-xs">
              <label className="block">
                <span className="sr-only">Number of units</span>
              <input
                id="units"
                name="units"
                type="number"
                inputMode="numeric"
                autoComplete="off"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                placeholder="e.g. 4"
                className="w-full px-5 py-3 rounded-2xl border border-white/15 bg-white/10 text-white text-[18px] font-extrabold placeholder:text-white/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#ff385c]/30"
              />
              </label>
            </div>
            <div className="w-full max-w-xs">
              <button
                type="submit"
                disabled={!units.trim() || pressed}
                className={[
                  "w-full py-3 rounded-2xl text-[18px] font-extrabold transition active:scale-[0.99]",
                  "select-none touch-manipulation",
                  !units.trim() || pressed
                    ? "bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
                    : "border border-white/15 bg-white/10 text-white hover:bg-white/15 cursor-pointer",
                ].join(" ")}
              >
                Next
              </button>
            </div>
          </form>
        )}

        <p className="mt-5 text-[11px] text-white/45 text-center">
          Not affiliated with any government agency.
        </p>
      </div>
    </AppShell>
  );
}
