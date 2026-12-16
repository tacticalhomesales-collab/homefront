"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { heroDraftFromSearch, type HeroDraftId } from "@/lib/heroDrafts";
import HeroDraftView from "./HeroDraftView";

function subscribe(onStoreChange: () => void) {
	window.addEventListener("popstate", onStoreChange);
	return () => window.removeEventListener("popstate", onStoreChange);
}

function draftOnClient(): HeroDraftId | null {
	return heroDraftFromSearch(window.location.search);
}

/** Preview drafts only. A request without ?draft= keeps the current hero, including in the server HTML. */
export default function HeroDraftGate({ children }: { children: ReactNode }) {
	const draft = useSyncExternalStore(subscribe, draftOnClient, () => null);
	if (draft) return <HeroDraftView id={draft} />;
	return children;
}
