"use client";

import LeadCapture from "@/components/site/LeadCapture";

export default function ConsultationForm({ offer }: { offer: "buyer" | "seller" | "general" }) {
  return <LeadCapture source="consultation" smsOffer={offer} heading="Prefer a callback? Leave your info" />;
}
