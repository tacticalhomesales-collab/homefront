import type { Metadata } from "next";
import AreaPage from "@/components/site/AreaPage";
import { areaBySlug, areaMetadata } from "@/lib/areas";

export const metadata: Metadata = areaMetadata("fallbrook");

export default function Page() {
  return <AreaPage area={areaBySlug("fallbrook")} />;
}
