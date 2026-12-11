import type { Metadata } from "next";
import AdContactView from "../AdContactView";
import { contactQueryFromRecord } from "@/lib/contactQuery";

export const metadata: Metadata = {
  title: "Talk or Text With a HomeFront Realtor | North County San Diego",
  description:
    "Connect directly with HomeFront's veteran-led real estate team in North County San Diego. Call or text a Realtor.",
  robots: { index: false, follow: false },
};

export default async function RealtorContactPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = contactQueryFromRecord(await searchParams);
  return <AdContactView query={query} priorityImage />;
}
