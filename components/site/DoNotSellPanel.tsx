"use client";

import { useState } from "react";
import { writeConsent } from "@/lib/finder/storage";

export default function DoNotSellPanel() {
  const [done, setDone] = useState(false);

  return (
    <div className="mt-6">
      <button
        type="button"
        className="min-h-12 rounded-xl border-2 border-white px-4 font-bold"
        onClick={() => {
          writeConsent("reject");
          setDone(true);
        }}
      >
        Do not sell or share
      </button>
      {done ? (
        <p role="status" className="mt-3 text-sm leading-relaxed">
          Saved on this device. Finder answers were cleared, and this browser will not keep new ones.
        </p>
      ) : null}
    </div>
  );
}
