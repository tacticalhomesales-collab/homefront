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
          url: "/homefront-badge.png",
          width: 1200,
          height: 630,
          alt: "HomeFront veteran-led North County San Diego real estate team",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/homefront-badge.png"],
    },
  };
}
