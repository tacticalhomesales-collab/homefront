"use client";

import { useEffect, useState } from "react";
import { PartnerShareBox } from "@/components/PartnerShareBox";

export default function PartnerDashboard() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const token = window.sessionStorage.getItem("hf_access_token");
    if (!token) {
      setData({ leads: [], signedOut: true });
      return;
    }
    fetch("/api/partner/leads", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setData);
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">
        Partner Dashboard
      </h1>

      <p className="mt-2">“You bring the trust. We bring the expertise.”</p>

      {data?.signedOut ? <p className="mt-4 text-sm text-white/70">Sign in from the HomeFront app to see people you&apos;ve invited.</p> : null}
      {data?.leads?.map((l: { id: string; name: string; status?: string }) => (
        <div key={l.id} className="mt-3 rounded-xl border p-3">
          <div>{l.name}</div>
          {l.status ? <div className="text-sm text-white/70">{l.status}</div> : null}
        </div>
      ))}

      <div className="mt-6">
        <h2 className="text-lg font-bold mb-2">Incentives</h2>
        <ul className="list-disc ml-6 text-white/80">
          <li>This list shows people invited with your partner code. It does not calculate fees.</li>
          <li>California limits certain fees to licensees. Nothing here is a promise of payment.</li>
        </ul>
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-bold mb-2">Qualified Affiliate Signup</h2>
        <ul className="list-disc ml-6 text-white/80">
          <li>A new household joins HomeFront using your link or QR code.</li>
          <li>They complete a quick intake so we can understand their housing goals.</li>
          <li>A HomeFront agent follows up about their housing plans.</li>
          <li>They sign a buyer-broker agreement with a participating agent.</li>
          <li>They are not already active in our system under the same phone or email.</li>
        </ul>
        <p className="mt-2 text-xs">
          This definition is designed to prevent spam and duplicate submissions. It is not a payment schedule.
        </p>
      </div>

      {/* Share tools (QR, etc.) would go here, e.g.: */}
      {/* <PartnerShareBox refCode={data?.partner?.refCode} referralUrl={data?.partner?.referralUrl} /> */}
    </main>
  );
}
