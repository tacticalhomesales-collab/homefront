"use client";

import { useRef, useState, type FormEvent } from "react";
import SuccessNext from "@/components/site/SuccessNext";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution } from "@/lib/landingAttribution";
import { EITHER_CHANNEL_CONSENT, PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";

const field = "mt-1 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-3 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

type Offer = "buyer" | "seller" | "general";

export default function ConsultationForm({ offer }: { offer: Offer }) {
  const buyer = offer === "buyer";
  const specific = offer !== "general";
  const button = buyer ? "Text me matching homes" : offer === "seller" ? "Send my free home value report" : "Request a free consultation";
  const locked = useRef(false);
  const hadPhone = useRef(false);
  const [state, setState] = useState<"ready" | "saving" | "saved">("ready");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const contact = resolveLeadContact(String(form.get("phone") || ""), String(form.get("email") || ""));
    if (name.length < 2) {
      setError("Enter your name.");
      return;
    }
    if (!contact.ok) {
      setError(contact.message);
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
    const journey: Record<string, string> = {
      ...attributionWithLanding(window.location.search, readLandingAttribution()),
      source: "consultation",
      intent: specific ? offer : String(form.get("interest")),
      consent_contact: "1",
      page_path: window.location.pathname,
    };
    if (specific) {
      journey.offer = buyer ? "home_shortlist" : "seller_cma";
      journey.notes = buyer
        ? `Preferred area: ${form.get("area")}; budget: ${form.get("budget")}`
        : `Property for market analysis: ${propertyAddress}`;
    }
    if (buyer) {
      const area = String(form.get("area") || "").trim();
      const budget = String(form.get("budget") || "").trim();
      if (area) journey.area = area;
      if (budget) journey.budget = budget;
    }
    if (offer === "seller") journey.property_address = propertyAddress;
    hadPhone.current = Boolean(contact.phone);
    try {
      const response = await fetch(buildApiUrl("/api/lead"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_name: name, lead_phone: contact.phone, lead_email: contact.email, sms_consent: true, journey, ref_code: query.get("ref"), page_url: window.location.href }),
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

  if (state === "saved") {
    const message = !hadPhone.current
      ? "Request received. A local agent will follow up."
      : buyer
      ? "Request received. HomeFront will text you about homes that fit your search."
      : offer === "seller"
        ? "Request received. HomeFront will text you your free home value report after reviewing comparable sales."
        : "Request received. A HomeFront agent will follow up at the number you provided.";
    return (
      <div className="rounded-[18px] border border-[rgba(20,35,58,0.14)] bg-white p-5">
        <SuccessNext message={message} offer={buyer ? "buyer" : offer === "seller" ? "seller" : "general"} />
      </div>
    );
  }
  return (
    <div>
      <h2 className="text-base font-bold leading-snug">Prefer a callback? Leave your info</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4 text-sm font-medium">
      <label>Your name<input className={field} name="name" autoComplete="name" required maxLength={100} /></label>
      <label>{PHONE_OR_EMAIL_LABEL}<input className={field} name="phone" type="tel" autoComplete="tel" maxLength={24} /></label>
      <label>Email<input className={field} name="email" type="email" autoComplete="email" maxLength={200} /></label>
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
      <label className="flex items-start gap-3 text-sm font-normal"><input className="mt-1" type="checkbox" required />{specific ? EITHER_CHANNEL_CONSENT : "I agree to be contacted by HomeFront about this consultation."}</label>
      {error && <p role="alert">{error}</p>}
      <button disabled={state === "saving"} className="rounded-full bg-[#1f6fa8] px-5 py-3.5 text-base font-bold text-white hover:bg-[#1a6296] disabled:opacity-60">
        {state === "saving" ? "Sending request…" : button}
      </button>
    </form>
    </div>
  );
}
