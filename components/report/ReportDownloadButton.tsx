"use client";

export default function ReportDownloadButton({
	href,
	token,
	isTest,
}: {
	href: string;
	token: string;
	isTest: boolean;
}) {
	const logDownload = () => {
		const pageUrl = window.location.href;
		const test = isTest || new URLSearchParams(window.location.search).get("hf_test") === "1";
		void fetch("/api/reports/download", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ token, hf_test: test ? "1" : undefined, page_url: pageUrl }),
			keepalive: true,
		}).catch(() => undefined);
	};

	return (
		<a
			href={href}
			onClick={logDownload}
			className="flex min-h-14 items-center justify-center rounded-full bg-[#38bdf8] px-5 text-lg font-bold text-[#101c2e]"
		>
			Download PDF
		</a>
	);
}
