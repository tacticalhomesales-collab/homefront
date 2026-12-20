import type { Metadata } from "next";

const ORIGIN = "https://www.thehomefront.ai";

/** Document title, description, canonical, and og:url for one indexable page. */
export function pageMeta({
  title,
  description,
  path,
  image,
  socialTitle,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  /** Short Open Graph / Twitter title. Defaults to the document title. */
  socialTitle?: string;
  type?: "website" | "article";
}): Metadata {
  const url = `${ORIGIN}${path}`;
  const previewTitle = socialTitle?.trim() || title;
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
      title: previewTitle,
      description,
      url,
      siteName: "HomeFront",
      type,
      images: [photo],
    },
    twitter: {
      card: "summary_large_image",
      title: previewTitle,
      description,
      images: [photo.url],
    },
  };
}
