"use client";

import { useEffect } from "react";

/** Keeps the chat-pill spacer navy on Option 3 pages. */
export default function NavyPageClass() {
	useEffect(() => {
		document.body.classList.add("hf-navy-page");
		return () => document.body.classList.remove("hf-navy-page");
	}, []);
	return null;
}
