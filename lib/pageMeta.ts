import type { Metadata } from "next";

const ORIGIN = "https://www.thehomefront.ai";

/** Document title, description, canonical, and og:url for one indexable page. */
export function pageMeta({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: "website" | "article";
}): Metadata {
  const url = `${ORIGIN}${path}`;
  const photo = image ?? {
    url: "/photos/hero-d3.jpg",
    width: 1152,
    height: 864,
    alt: "Palm-lined street at sunset leading to the ocean",
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      siteName: "HomeFront",
      type,
      images: [photo],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [photo.url],
    },
  };
}
