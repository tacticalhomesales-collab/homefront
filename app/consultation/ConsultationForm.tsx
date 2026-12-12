"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { TCPA_DISCLOSURE } from "@/lib/compliance";
import { buildApiUrl } from "@/lib/publicApp";

const field = "mt-1 w-full rounded-lg border border-white/25 bg-[#151b22] px-3 py-3 text-base text-white focus:outline-2 focus:outline-rose-400";
const attributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid", "gad_campaignid", "gad_source"];

type Offer = "buyer" | "seller" | "general";

export default function ConsultationForm({ offer }: { offer: Offer }) {
  const buyer = offer === "buyer";
  const specific = offer !== "general";
  const button = buyer ? "Text me matching homes" : offer === "seller" ? "Send my free home value report" : "Request a free consultation";
  const locked = useRef(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"ready" | "saving" | "saved">("ready");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").replace(/\D/g, "");
    if (name.length < 2 || phone.length < 10 || phone.length > 15) {
      setError("Enter your name and a phone number including the area code.");
      return;
    }
    if (form.get("tcpa") !== "on") {
      setError("Consent is required.");
      return;
    }
    const propertyAddress = String(form.get("property_address") || "").trim();
    if (offer === "seller" && !propertyAddress) {
      setError("Enter the address of the home you want analyzed.");
      return;
    }
    locked.current = true;
    setState("saving");
    setError("");
    const query = new URLSearchParams(window.location.search);
    const journey: Record<string, string> = { source: "consultation", intent: specific ? offer : String(form.get("interest")), consent_contact: "1" };
    if (specific) {
      journey.offer = buyer ? "home_shortlist" : "seller_cma";
      journey.notes = buyer
        ? `Preferred area: ${form.get("area")}; budget: ${form.get("budget")}`
        : `Property for market analysis: ${propertyAddress}`;
    }
    if (offer === "seller") journey.property_address = propertyAddress;
    for (const key of attributionKeys) {
      const value = query.get(key);
      if (value) journey[key] = value;
    }
    try {
      const response = await fetch(buildApiUrl("/api/lead"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_name: name,
          lead_phone: phone,
          journey,
          ref_code: query.get("ref"),
          tcpa_checked: true,
          page_url: window.location.href,
          company_website: honeypot.current?.value || "",
        }),
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error("Save failed");
    } catch {
      locked.current = false;
      setState("ready");
      setError("We couldn't confirm your request. Please try again or call (442) 436-8161.");
      return;
    }
    setState("saved");
    trackContactAction("lead");
  }

  if (state === "saved") return <p role="status" className="rounded-xl border border-white/20 p-5">{buyer ? "Request received. HomeFront will text you about homes that fit your search." : offer === "seller" ? "Request received. HomeFront will text you your free home value report after reviewing comparable sales." : "Request received. A HomeFront agent will follow up at the number you provided."}</p>;
  return (
    <div>
      <h2 className="text-base font-bold leading-snug">Prefer a callback? Leave your info</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4 text-sm font-medium">
      <label>Your name<input className={field} name="name" autoComplete="name" required maxLength={100} /></label>
      <label>Phone number<input className={field} name="phone" type="tel" autoComplete="tel" required maxLength={24} /></label>
      {buyer && <>
        <label>Preferred city or ZIP<input className={field} name="area" required maxLength={80} placeholder="e.g. Fallbrook" /></label>
        <label>Price range<input className={field} name="budget" required maxLength={60} placeholder="e.g. $650,000–$750,000" /></label>
      </>}
      {offer === "seller" && <label>Property address, including city or ZIP<input className={field} name="property_address" required maxLength={200} placeholder="Street address, unit if applicable, city or ZIP" /></label>}
      {!specific && <label>What would you like help with?
        <select className={field} name="interest" required defaultValue="">
          <option disabled value="">Choose one</option><option value="buyer">Buying</option><option value="seller">Selling</option><option value="both">Both</option>
        </select>
      </label>}
      <label className="flex items-start gap-3 text-sm font-normal"><input className="mt-1" type="checkbox" required />{specific ? "I agree to receive a text from HomeFront about this request." : "I agree to be contacted by HomeFront about this consultation."}</label>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
        <label>Company website<input ref={honeypot} name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
      <label className="flex items-start gap-3 text-sm font-normal">
        <input className="mt-1" type="checkbox" name="tcpa" value="on" />
        <span>{TCPA_DISCLOSURE}</span>
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={state === "saving"} className="rounded-lg bg-[#c32948] px-5 py-3.5 text-base font-bold text-white hover:bg-[#ac233e] disabled:opacity-60">
        {state === "saving" ? "Sending request…" : button}
      </button>
    </form>
    </div>
  );
}
