"use client";

import { useRef, useState, type FormEvent } from "react";
import SuccessNext from "@/components/site/SuccessNext";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { buildApiUrl } from "@/lib/publicApp";
import { tapConsentRecord, tcpaClickToAgreeText } from "@/lib/tcpaDisclosure";
import TcpaDisclosure from "@/components/site/TcpaDisclosure";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-1.5 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

type Offer = "buyer" | "seller" | "general";

export default function ConsultationForm({ offer }: { offer: Offer }) {
  const buyer = offer === "buyer";
  const specific = offer !== "general";
  const button = buyer ? "Text me matching homes" : offer === "seller" ? "Send my home value report" : "Request a consultation";
  const locked = useRef(false);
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
    const propertyAddress = String(form.get("property_address") || "").trim();
    if (offer === "seller" && !propertyAddress) {
      setError("Enter the address of the home you want analyzed.");
      return;
    }
    locked.current = true;
    setState("saving");
    setError("");
    const query = new URLSearchParams(window.location.search);
    const consentedAt = new Date().toISOString();
    const consent = tapConsentRecord(consentedAt, tcpaClickToAgreeText(button));
    const journey: Record<string, string | boolean> = {
      ...attributionFromSearch(window.location.search),
      source: "consultation",
      intent: specific ? offer : String(form.get("interest")),
      consent_contact: "1",
      page_path: window.location.pathname,
      ...consent,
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
    try {
      const response = await fetch(buildApiUrl("/api/lead"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_name: name, lead_phone: phone, sms_consent: true, journey, ref_code: query.get("ref") }),
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error("Save failed");
    } catch {
      locked.current = false;
      setState("ready");
      setError("We couldn't confirm your request. Please try again or call (442) 436-8161.");
      return;
    }
    setState("saved");
    rememberLeadFormSubmit({ name });
    trackContactAction("lead");
  }

  if (state === "saved") {
    const message = buyer
      ? "Request received. HomeFront will text you about homes that fit your search."
      : offer === "seller"
        ? "Request received. HomeFront will text you your home value report after reviewing comparable sales."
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
      <form onSubmit={submit} className="mt-2 grid gap-1.5 text-sm font-medium">
      <label>Your name<input className={field} id="name" name="name" type="text" autoComplete="name" required maxLength={100} /></label>
      <label>Phone number<input className={field} id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={24} /></label>
      {buyer && <>
        <label>Preferred city or ZIP<input className={field} id="area" name="area" type="text" autoComplete="address-level2" required maxLength={80} placeholder="e.g. Fallbrook" /></label>
        <label>Price range<input className={field} id="budget" name="budget" type="text" autoComplete="off" required maxLength={60} placeholder="e.g. $650,000–$750,000" /></label>
      </>}
      {offer === "seller" && <label>Property address, including city or ZIP<input className={field} id="property_address" name="property_address" type="text" autoComplete="street-address" required maxLength={200} placeholder="Street address, unit if applicable, city or ZIP" /></label>}
      {!specific && <label>What would you like help with?
        <select className={field} name="interest" required defaultValue="">
          <option disabled value="">Choose one</option><option value="buyer">Buying</option><option value="seller">Selling</option><option value="both">Both</option>
        </select>
      </label>}
      {error && <p role="alert">{error}</p>}
      <TcpaDisclosure id="consultation-lead-consent" buttonLabel={button} tone="light" />
      <button disabled={state === "saving"} aria-describedby="consultation-lead-consent" className="rounded-full bg-[#1d6fa5] px-5 py-2.5 text-base font-bold text-white hover:bg-[#1a6296] disabled:opacity-60">
        {state === "saving" ? "Sending request…" : button}
      </button>
    </form>
    </div>
  );
}
