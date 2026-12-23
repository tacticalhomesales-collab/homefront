export const SAMPLE_CMA_HEADING = "See a sample report";
export const SAMPLE_CMA_NOTE = "Sample report with made-up example data. Yours uses real sales near your home.";
export const SAMPLE_CMA_DOWNLOAD_LABEL = "Download the sample (PDF)";
export const SAMPLE_CMA_GET_REPORT_LABEL = "Get my report";
export const SAMPLE_CMA_PDF_HREF = "/sample-cma/HomeFront-Sample-Market-Analysis-web.pdf";
export const SAMPLE_CMA_COVER_THUMB = "/sample-cma/pages/page-01-cover-thumb.webp";
export const SAMPLE_CMA_PAGE_WIDTH = 1200;
export const SAMPLE_CMA_PAGE_HEIGHT = 1553;
export const SAMPLE_CMA_COVER_THUMB_WIDTH = 600;
export const SAMPLE_CMA_COVER_THUMB_HEIGHT = 776;
export const SELLER_ADDRESS_FIELD_ID = "seller-property-address";
export const SAMPLE_CMA_VIEW_EVENT = "sample_cma_view";
export const SAMPLE_CMA_DOWNLOAD_EVENT = "sample_cma_download";

export const SAMPLE_CMA_PAGE_TITLES = [
	"Cover",
	"Executive Summary",
	"Subject Property",
	"Comparable Sales",
	"The Comparable Sales Up Close",
	"Lot-Size & Market Adjustments",
	"Pricing Strategy",
	"Potential Seller Net Sheet",
	"How We'll Walk Through This",
] as const;

export type SampleCmaPage = {
	page: number;
	title: (typeof SAMPLE_CMA_PAGE_TITLES)[number];
	src: string;
	alt: string;
};

export const SAMPLE_CMA_PAGES: SampleCmaPage[] = SAMPLE_CMA_PAGE_TITLES.map((title, index) => {
	const page = index + 1;
	const padded = String(page).padStart(2, "0");
	return {
		page,
		title,
		src: `/sample-cma/pages/page-${padded}.webp`,
		alt: `Sample market analysis page ${page}: ${title}`,
	};
});
