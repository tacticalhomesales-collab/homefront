import type { Metadata } from "next";

const ORIGIN = "https://www.thehomefront.ai";

/** Document title, description, canonical, and og:url for one indexable page. */
export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${ORIGIN}${path}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}
