"use client";

import { useEffect } from "react";
import { prepareContactTracking } from "@/lib/contactTracking";

/** Remember ?hf_test=1 for this tab and configure GA4 when that id is set. */
export default function ContactTrackingReady() {
  useEffect(() => {
    prepareContactTracking();
  }, []);
  return null;
}
