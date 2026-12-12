"use client";

import { TCPA_DISCLOSURE } from "@/lib/compliance";

export default function TcpaConsent({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 accent-[#ff385c]"
        data-testid="tcpa"
      />
      <span className="text-[11px] leading-snug text-white/75">{TCPA_DISCLOSURE}</span>
    </label>
  );
}
