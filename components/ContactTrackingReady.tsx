"use client";

import { useEffect } from "react";
import { prepareContactTracking } from "@/lib/contactTracking";

/** Remember ?hf_test=1 for this tab and configure GA4 when that id is set. */
export default function ContactTrackingReady() {
  useEffect(() => {
    try {
      if (document.documentElement.dataset.hfDemo === "1") sessionStorage.setItem("hf_test", "1");
    } catch {
      // Private mode can block storage. The URL flag still works.
    }
    prepareContactTracking();
  }, []);
  return null;
}
