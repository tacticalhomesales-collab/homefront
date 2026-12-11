"use client";

import { useSearchParams } from "next/navigation";
import { contactQueryFromGetter } from "@/lib/contactQuery";
import AdContactView from "./AdContactView";

type ContactIntent = "buyer" | "seller" | "generic";

export default function AdContact({ fixedIntent, priorityImage = false }: { fixedIntent?: ContactIntent; priorityImage?: boolean } = {}) {
  const params = useSearchParams();
  return <AdContactView query={contactQueryFromGetter((key) => params.get(key))} fixedIntent={fixedIntent} priorityImage={priorityImage} />;
}
