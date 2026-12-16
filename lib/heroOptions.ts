export type HeroPhotoId = "1" | "2" | "3" | "4" | "team" | "kienan";

export type HeroPhoto = {
	id: HeroPhotoId;
	src: string;
	alt: string;
	focus: string;
	/** Full-bleed, or the photo in the top of the screen with the type on a navy panel. */
	layout: "bleed" | "panel";
	/** Not rendered. */
	photographer: string;
	photoId: string;
	source: string;
};

/**
 * Preview-only hillside estates. No query keeps the glass villa
 * (Pexels 13752348, Gustavo Galeano Maz) as the fallback.
 */
export const HERO_PHOTOS: Record<HeroPhotoId, HeroPhoto> = {
	"1": {
		id: "1",
		src: "/photos/hero-lux-1.jpg",
		alt: "A modern hillside estate with warm windows and a pool at sunset",
		focus: "32% 50%",
		layout: "bleed",
		photographer: "Ahmet ÇÖTÜR",
		photoId: "31817157",
		source: "https://www.pexels.com/photo/luxurious-modern-villa-with-infinity-pool-at-sunset-31817157/",
	},
	"2": {
		id: "2",
		src: "/photos/hero-lux-2.jpg",
		alt: "A modern villa with a lit pool under a pink sunset sky",
		focus: "62% 50%",
		layout: "bleed",
		photographer: "aksinfo7 universe",
		photoId: "36676879",
		source: "https://www.pexels.com/photo/modern-luxury-villa-with-pool-at-sunset-36676879/",
	},
	"3": {
		id: "3",
		src: "/photos/hero-lux-3.jpg",
		alt: "A modern white house with palm trees and a pool at twilight",
		focus: "48% 50%",
		layout: "bleed",
		photographer: "Jonathan Borba",
		photoId: "36394726",
		source: "https://www.pexels.com/photo/modern-brazilian-villa-with-pool-at-twilight-36394726/",
	},
	"4": {
		id: "4",
		src: "/photos/hero-lux-4.jpg",
		alt: "A modern villa with warm interior light and a pool at dusk",
		focus: "40% 50%",
		layout: "bleed",
		photographer: "Ahmet ÇÖTÜR",
		photoId: "24805054",
		source: "https://www.pexels.com/photo/view-of-the-terrace-with-a-swimming-pool-at-the-resort-24805054/",
	},
	team: {
		id: "team",
		src: "/photos/team-four.jpg",
		alt: "The four members of the HomeFront real estate team",
		focus: "center 35%",
		layout: "panel",
		photographer: "HomeFront",
		photoId: "team-four",
		source: "/photos/team-four.jpg",
	},
	kienan: {
		id: "kienan",
		src: "/photos/team-kienan.jpg",
		alt: "Portrait of Kienan Wubs",
		focus: "center 18%",
		layout: "panel",
		photographer: "HomeFront",
		photoId: "team-kienan",
		source: "/photos/team-kienan.jpg",
	},
};

export function heroPhotoFromSearch(search: string): HeroPhoto | null {
	const raw = search.startsWith("?") ? search.slice(1) : search;
	const value = new URLSearchParams(raw).get("photo");
	if (value === "1" || value === "2" || value === "3" || value === "4" || value === "team" || value === "kienan") return HERO_PHOTOS[value];
	return null;
}
