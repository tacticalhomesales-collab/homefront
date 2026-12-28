"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import AppShell from "../../components/AppShell";
import ChoiceButton from "../_components/ChoiceButton";

const PROPERTY_TYPES = ["Single-Family", "Condo", "Townhome", "Multi-Family", "Land", "Other"] as const;

export default function SellPropertyPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [occupied, setOccupied] = useState("");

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

  const onPickPropertyType = (value: string) => {
    if (pressed) return;
    setActiveLabel(value);
    setPressed(true);
    setPropertyType(value);

    setTimeout(() => {
      setPressed(false);
      setActiveLabel(null);
      setStep(3);
    }, 120);
  };

  const onPickOccupied = (value: string) => {
    if (pressed) return;
    setActiveLabel(value);
    setPressed(true);
    setOccupied(value);

    const q = new URLSearchParams();
    for (const [k, v] of sp.entries()) q.set(k, v);
    q.set("property_location", location);
    q.set("property_type", propertyType);
    q.set("property_occupied", value);

    const href = `/sell-timeline?${q.toString()}`;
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
        style={{ marginTop: "-0.75rem" }}
      >
        <div className="flex flex-col items-center justify-center pointer-events-none mb-2">
          <h1 className="text-2xl font-extrabold tracking-tight leading-none text-white mb-0.5">
            {step === 1 && "Property Location"}
            {step === 2 && "Property Type"}
            {step === 3 && "Occupancy"}
          </h1>
          <p className="mt-1 text-sm font-semibold text-white/70">
            {step === 1 && "Where is the property you're selling?"}
            {step === 2 && "What type of property?"}
            {step === 3 && "Is it currently occupied?"}
          </p>
        </div>

        {/* Step 1: Location Input */}
        {step === 1 && (
          <form
            className="mt-3 relative z-50"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitLocation();
            }}
          >
            <div className="w-[calc(100%+2.5rem)] -mx-5">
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
                className="w-full rounded-2xl px-4 py-3 border border-white/15 bg-white/10 text-white text-[17px] font-extrabold placeholder:text-white/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#ff385c]/30"
              />
              </label>
            </div>
            <div className="mt-3 w-[calc(100%+2.5rem)] -mx-5">
              <button
                type="submit"
                disabled={!location.trim() || pressed}
                className={[
                  "cursor-pointer pointer-events-auto block w-full py-2.5 rounded-xl text-[15px] font-extrabold transition active:scale-[0.99] select-none touch-manipulation focus:outline-none focus-visible:ring-4 focus-visible:ring-[#ff385c]/30",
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
          <div className="mt-3 relative z-50">
            <div className="grid grid-cols-2 gap-3">
              {PROPERTY_TYPES.map((type) => (
                <GridButton key={type} label={type} onClick={() => onPickPropertyType(type)} />
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Occupied */}
        {step === 3 && (
          <div className="mt-2 relative z-50 flex flex-col gap-2 items-center">
            <div className="w-full max-w-xs">
              <ChoiceButton
                label="Yes"
                active={activeLabel === "yes"}
                disabled={pressed}
                onClick={() => onPickOccupied("yes")}
              />
            </div>
            <div className="w-full max-w-xs">
              <ChoiceButton
                label="No"
                active={activeLabel === "no"}
                disabled={pressed}
                onClick={() => onPickOccupied("no")}
              />
            </div>
          </div>
        )}

        <p className="mt-5 text-[11px] text-white/45 text-center">Not affiliated with any government agency.</p>
      </div>
    </AppShell>
  );
}
