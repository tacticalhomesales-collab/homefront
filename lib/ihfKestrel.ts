/** Exact iHomefinder Kestrel snippets from the account. Do not reformat. */

export const IHF_KESTREL_SCRIPT_SRC = "https://kestrel.idxhome.com/ihf-kestrel.js";

export const IHF_KESTREL_CONFIG_SCRIPT = `	window.ihfKestrel = window.ihfKestrel || {};
	ihfKestrel.config = {
		platform: "custom",
		authenticationToken: "89a78358-1b6d-4a65-a3cb-8635e2147f3d",
	};`;

export const IHF_PAGE_EMBED_SCRIPT = `    document.currentScript.replaceWith(ihfKestrel.render());`;

export const IHF_QUICK_SEARCH_WIDGET_SCRIPT = `	document.currentScript.replaceWith(ihfKestrel.render({
		"component": "quickSearchWidget",
		"style": "universal"
	}));`;
