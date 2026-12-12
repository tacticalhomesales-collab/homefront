export const CONCEPTS = [
  { id: "search", label: "Search", bar: "#FFFFFF" },
  { id: "areas", label: "Areas", bar: "#F3F6F4" },
  { id: "quiz", label: "Quiz", bar: "#F6F3EC" },
  { id: "bank", label: "Bank", bar: "#0E1C33" },
  { id: "feed", label: "Feed", bar: "#F3EEE6" },
] as const;

export type ConceptId = (typeof CONCEPTS)[number]["id"];

export const DEFAULT_CONCEPT: ConceptId = "search";

const KEY = "hf_concept";

export function readConcept(demo: boolean): ConceptId {
  if (!demo) return DEFAULT_CONCEPT;
  try {
    const saved = localStorage.getItem(KEY);
    if (CONCEPTS.some((item) => item.id === saved)) return saved as ConceptId;
  } catch {
    // Use the default concept when storage is blocked.
  }
  return DEFAULT_CONCEPT;
}

export function applyConcept(id: ConceptId, persist: boolean) {
  const concept = CONCEPTS.find((item) => item.id === id) || CONCEPTS[0];
  document.documentElement.dataset.concept = concept.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", concept.bar);
  if (!persist) return;
  try {
    localStorage.setItem(KEY, concept.id);
  } catch {
    // The choice still paints this session.
  }
}
