import type { Metadata } from "next";
import AreaPage from "@/components/site/AreaPage";
import { areaBySlug, areaMetadata } from "@/lib/areas";

export const metadata: Metadata = areaMetadata("temecula");

export default function Page() {
  return <AreaPage area={areaBySlug("temecula")} />;
}
