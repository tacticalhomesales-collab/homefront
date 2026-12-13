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
    openGraph: {
      title,
      description,
      url,
      siteName: "HomeFront",
      type: "website",
      images: [
        {
          url: "/photos/hero-d3.jpg",
          width: 1152,
          height: 864,
          alt: "Palm-lined street at sunset leading to the ocean",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/photos/hero-d3.jpg"],
    },
  };
}
