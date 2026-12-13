import type { Metadata } from "next";
import AdContactView from "../AdContactView";
import { contactQueryFromRecord } from "@/lib/contactQuery";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Talk or Text With a HomeFront Realtor | North County San Diego",
  description:
    "Connect directly with HomeFront's veteran-led real estate team in North County San Diego. Text or call a Realtor.",
  path: "/contact/realtor",
});

export default async function RealtorContactPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = contactQueryFromRecord(await searchParams);
  return <AdContactView query={query} priorityImage showServiceAreas />;
}
