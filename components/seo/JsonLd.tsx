const ORIGIN = "https://www.thehomefront.ai";

export function BreadcrumbJsonLd({ items }: { items: { name: string; path: string }[] }) {
	const data = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: `${ORIGIN}${item.path === "/" ? "" : item.path}`,
		})),
	};
	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function PersonJsonLd({
	name,
	path,
	image,
	telephone,
}: {
	name: string;
	path: string;
	image: string;
	telephone: string;
}) {
	const data = {
		"@context": "https://schema.org",
		"@type": "Person",
		name,
		jobTitle: "Realtor",
		url: `${ORIGIN}${path}`,
		image: image.startsWith("http") ? image : `${ORIGIN}${image}`,
		telephone,
		worksFor: [
			{ "@type": "Organization", name: "HomeFront Realty Group", url: ORIGIN },
			{ "@type": "Organization", name: "Stemmerman Realty Group" },
		],
	};
	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
