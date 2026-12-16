export type HeroPhotoId = "1" | "2" | "3" | "4" | "5" | "6";

export type HeroPhoto = {
	id: HeroPhotoId;
	src: string;
	alt: string;
	focus: string;
	/** Not rendered. */
	photographer: string;
	photoId: string;
	source: string;
};

/** Preview-only alternates. The default hero photo stays hero-luxury.jpg. */
export const HERO_PHOTOS: Record<HeroPhotoId, HeroPhoto> = {
	"1": {
		id: "1",
		src: "/photos/hero-pick-1.jpg",
		alt: "A white Spanish-style house with a tile roof and palm trees",
		focus: "center 70%",
		photographer: "Phil Evenden",
		photoId: "36241381",
		source: "https://www.pexels.com/photo/charming-spanish-style-home-with-palm-trees-36241381/",
	},
	"2": {
		id: "2",
		src: "/photos/hero-opt-2.jpg",
		alt: "A Mediterranean house with a tile roof and tall palm trees",
		focus: "center",
		photographer: "Robert So",
		photoId: "34960813",
		source: "https://www.pexels.com/photo/luxurious-mediterranean-style-villa-with-palm-trees-34960813/",
	},
	"3": {
		id: "3",
		src: "/photos/hero-opt-3.jpg",
		alt: "A white house on a hillside in warm late-day light",
		focus: "center 62%",
		photographer: "Petra Nesti",
		photoId: "37013077",
		source: "https://www.pexels.com/photo/charming-suburban-home-in-calabasas-california-37013077/",
	},
	"4": {
		id: "4",
		src: "/photos/hero-pick-4b.jpg",
		alt: "White houses and palm trees on a hillside in warm light",
		focus: "center 55%",
		photographer: "Darya Sannikova",
		photoId: "30151761",
		source: "https://www.pexels.com/photo/charming-southern-california-homes-at-sunset-30151761/",
	},
	"5": {
		id: "5",
		src: "/photos/hero-opt-5.jpg",
		alt: "A tile-roof house with palm trees beside the water",
		focus: "center 40%",
		photographer: "Eric Prouzet",
		photoId: "15334543",
		source: "https://www.pexels.com/photo/palms-in-front-of-house-building-in-california-15334543/",
	},
	"6": {
		id: "6",
		src: "/photos/hero-pick-6b.jpg",
		alt: "A backyard pool with palm trees beside a house",
		focus: "center",
		photographer: "Curtis Adams",
		photoId: "36777953",
		source: "https://www.pexels.com/photo/luxury-modern-backyard-pool-with-deck-and-palm-trees-36777953/",
	},
};

export function heroPhotoFromSearch(search: string): HeroPhoto | null {
	const raw = search.startsWith("?") ? search.slice(1) : search;
	const value = new URLSearchParams(raw).get("photo");
	if (value === "1" || value === "2" || value === "3" || value === "4" || value === "5" || value === "6") return HERO_PHOTOS[value];
	return null;
}
