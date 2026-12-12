"use client";

import { useSyncExternalStore } from "react";
import { answersFromQuery, answersToQuery, type FinderAnswers } from "@/lib/finder/programs";
import { CONSENT_STORAGE_KEY, FINDER_STORAGE_KEY } from "@/lib/siteCopy";

export type ConsentChoice = "accept" | "reject";

export function readConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "accept" || value === "reject" ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(choice: ConsentChoice) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    if (choice === "reject") window.localStorage.removeItem(FINDER_STORAGE_KEY);
  } catch {
    // Private mode can block storage. The page still works.
  }
  window.dispatchEvent(new Event("hf-consent"));
}

export function rememberFinderAnswers(answers: FinderAnswers) {
  if (readConsent() !== "accept") return;
  try {
    window.localStorage.setItem(FINDER_STORAGE_KEY, answersToQuery(answers));
  } catch {
    // Ignore storage failures.
  }
  window.dispatchEvent(new Event("hf-finder"));
}

export function recallFinderAnswers(): FinderAnswers | null {
  if (readConsent() !== "accept") return null;
  try {
    const raw = window.localStorage.getItem(FINDER_STORAGE_KEY);
    if (!raw) return null;
    return answersFromQuery(raw);
  } catch {
    return null;
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("hf-consent", onStoreChange);
  window.addEventListener("hf-finder", onStoreChange);
  return () => {
    window.removeEventListener("hf-consent", onStoreChange);
    window.removeEventListener("hf-finder", onStoreChange);
  };
}

let cachedConsent: ConsentChoice | null = null;
let cachedConsentRaw: string | null = null;

function consentSnapshot(): ConsentChoice | null {
  const raw = readConsent();
  if (raw === cachedConsentRaw) return cachedConsent;
  cachedConsentRaw = raw;
  cachedConsent = raw;
  return cachedConsent;
}

let cachedFinderRaw: string | null | undefined;
let cachedFinder: FinderAnswers | null = null;

function finderSnapshot(): FinderAnswers | null {
  let raw: string | null = null;
  if (readConsent() === "accept") {
    try {
      raw = window.localStorage.getItem(FINDER_STORAGE_KEY);
    } catch {
      raw = null;
    }
  }
  if (raw === cachedFinderRaw) return cachedFinder;
  cachedFinderRaw = raw;
  cachedFinder = raw ? answersFromQuery(raw) : null;
  return cachedFinder;
}

export function useConsentChoice() {
  return useSyncExternalStore(subscribe, consentSnapshot, () => null);
}

export function useSavedFinderAnswers() {
  return useSyncExternalStore(subscribe, finderSnapshot, () => null);
}
