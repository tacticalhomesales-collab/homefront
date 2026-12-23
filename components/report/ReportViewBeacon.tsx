"use client";

import { useEffect } from "react";

const VISIBLE_MS = 1500;

export default function ReportViewBeacon({ token, isTest }: { token: string; isTest: boolean }) {
	useEffect(() => {
		let timer = 0;
		let sent = false;

		const send = () => {
			if (sent) return;
			sent = true;
			const pageUrl = window.location.href;
			const test = isTest || new URLSearchParams(window.location.search).get("hf_test") === "1";
			void fetch("/api/reports/view", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ token, hf_test: test ? "1" : undefined, page_url: pageUrl }),
				keepalive: true,
			}).catch(() => undefined);
		};

		const arm = () => {
			window.clearTimeout(timer);
			if (document.visibilityState !== "visible") return;
			timer = window.setTimeout(send, VISIBLE_MS);
		};

		arm();
		document.addEventListener("visibilitychange", arm);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", arm);
		};
	}, [token, isTest]);

	return null;
}
