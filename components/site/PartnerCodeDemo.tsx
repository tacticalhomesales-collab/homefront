"use client";

import { useState } from "react";

export default function PartnerCodeDemo() {
  const [code, setCode] = useState("");
  const [saved, setSaved] = useState("");

  function save() {
    const next = code.trim().toUpperCase();
    if (!next) return;
    try {
      window.localStorage.setItem("hf_partner_public_code", next);
    } catch {
      // Storage can be blocked. Still show the note.
    }
    setSaved(next);
  }

  return (
    <form
      id="partner-code"
      className="rounded-2xl border border-white/15 bg-white/5 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <h2 className="text-lg font-bold">Partner code</h2>
      <p className="mt-1 text-sm text-white/75">
        Optional. A code stays on this device so a later conversation can mention it. This preview sends nothing.
      </p>
      <label className="mt-3 block text-sm font-semibold">
        Code
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          maxLength={12}
          className="mt-1 w-full rounded-lg border border-white/25 bg-[#151b22] px-3 py-3 text-base"
        />
      </label>
      <button type="submit" className="mt-3 min-h-12 rounded-xl bg-white px-4 font-bold text-[#0b0f14]">
        Save on this device
      </button>
      {saved ? <p className="mt-3 text-sm" role="status">Partner code {saved} noted on this device. Nothing was sent.</p> : null}
    </form>
  );
}
